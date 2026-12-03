export const queryKeys = {
  workspaceMembers: () => ["workspace", "members"] as const,
  interviews: {
    all: () => ["interviews"] as const,
    list: (range: { from?: string; to?: string } = {}) => ["interviews", "list", range] as const,
    detail: (id: string) => ["interviews", "detail", id] as const,
  },
  candidates: {
    all: () => ["candidates"] as const,
    list: () => ["candidates", "list"] as const,
    detail: (id: string) => ["candidates", "detail", id] as const,
  },
  rubricVersions: () => ["rubric_versions"] as const,
};
