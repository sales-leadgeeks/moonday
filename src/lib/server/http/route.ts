import type { RequestEvent } from '@sveltejs/kit';
import type { z } from 'zod';
import { say } from '$lib/server/messages';
import { currentUser, type CurrentUser } from '../auth/current-user';
import { isDiskFull } from '../db/client';
import { DEFAULT_MAX_BODY_BYTES, readJsonBody } from './body';
import { ApiError, failureResponse, type UnexpectedFailure } from './errors';
import { enforceRateLimit, type RateLimitName } from './rate-limit';

/**
 * Every API route is built from `apiRoute` or `userRoute`. They own what must never differ between
 * routes: rate limiting, body size, validation, the current user and the error shape. A handler gets
 * validated input and returns a `Response`; to refuse, it throws an `ApiError`.
 */
export interface ApiRouteOptions<Body, Query, Params> {
	/** Names the operation in logs, e.g. `memories.create`. */
	operation: string;
	rateLimit?: RateLimitName;
	body?: z.ZodType<Body>;
	/** Treat a missing body as `{}`. */
	bodyOptional?: boolean;
	maxBodyBytes?: number;
	query?: z.ZodType<Query>;
	params?: z.ZodType<Params>;
	/** What the client is told when the handler fails unexpectedly. */
	failure?: UnexpectedFailure;
	/** Whether a request that changes nothing is a POST, because of what it carries. */
	onlyReads?: boolean;
}

export interface ApiContext<Body, Query, Params> {
	event: RequestEvent;
	body: Body;
	query: Query;
	params: Params;
}

export type UserApiContext<Body, Query, Params> = ApiContext<Body, Query, Params> & {
	user: CurrentUser;
};

/** Lets tests check every route's policy without calling it. */
export interface RouteHandler {
	// SvelteKit types each route's event with its own params; validation happens here instead.
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	(event: RequestEvent<any, any>): Promise<Response>;
	readonly policy: Readonly<{
		operation: string;
		rateLimit?: RateLimitName;
		validatesBody: boolean;
		maxBodyBytes: number;
		needsUser: boolean;
	}>;
}

function build<Body, Query, Params, Context>(
	options: ApiRouteOptions<Body, Query, Params>,
	needsUser: boolean,
	extend: (context: ApiContext<Body, Query, Params>) => Promise<Context>,
	handler: (context: Context) => Response | Promise<Response>
): RouteHandler {
	const run = async (event: RequestEvent): Promise<Response> => {
		try {
			if (options.rateLimit) enforceRateLimit(event, options.rateLimit);
			const params = options.params ? options.params.parse(event.params) : undefined;
			const query = options.query
				? options.query.parse(Object.fromEntries(event.url.searchParams))
				: undefined;
			const body = options.body
				? options.body.parse(
						await readJsonBody(event.request, {
							maxBytes: options.maxBodyBytes,
							optional: options.bodyOptional
						})
					)
				: undefined;
			const context = await extend({ event, body, query, params } as ApiContext<
				Body,
				Query,
				Params
			>);
			return await handler(context);
		} catch (error) {
			return failureResponse(error, {
				operation: options.operation,
				event,
				failure: options.failure
			});
		}
	};
	return Object.assign(run, {
		policy: Object.freeze({
			operation: options.operation,
			rateLimit: options.rateLimit,
			validatesBody: Boolean(options.body),
			maxBodyBytes: options.maxBodyBytes ?? DEFAULT_MAX_BODY_BYTES,
			needsUser
		})
	});
}

/** A route that needs no user record, such as a relay to a local service. */
export function apiRoute<Body = undefined, Query = undefined, Params = undefined>(
	options: ApiRouteOptions<Body, Query, Params>,
	handler: (context: ApiContext<Body, Query, Params>) => Response | Promise<Response>
): RouteHandler {
	return build(options, false, async (context) => context, handler);
}

/** A route that reads or writes the current user's data. */
export function userRoute<Body = undefined, Query = undefined, Params = undefined>(
	options: ApiRouteOptions<Body, Query, Params>,
	handler: (context: UserApiContext<Body, Query, Params>) => Response | Promise<Response>
): RouteHandler {
	return build(
		options,
		true,
		async (context) => {
			const { method } = context.event.request;
			// Deleting makes room. What comes in is written to the log, to the tables and to their indexes.
			const size = Number(context.event.request.headers.get('content-length')) || 0;
			const makesRoom = options.onlyReads || method === 'GET' || method === 'DELETE';
			if (!makesRoom && isDiskFull(size * 3)) {
				throw new ApiError(507, 'DISK_FULL', say.refusals.diskFull);
			}
			return { ...context, user: await currentUser(context.event) };
		},
		handler
	);
}
