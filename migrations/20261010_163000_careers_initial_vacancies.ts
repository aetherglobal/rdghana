// Seeded launch vacancies through the Local API, which only works while the code and the
// database schema match. Already applied everywhere it was needed, so new databases skip it.
export async function up(): Promise<void> {}

export async function down(): Promise<void> {}
