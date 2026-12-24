export type EvalContext = {
	/** Replies come from a configured AI service instead of the script used in tests. */
	usesRealModel: boolean;
	/** The local embedding model could be loaded. */
	usesEmbeddings: boolean;
};
