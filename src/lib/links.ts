const GENRANK = "https://www.genrank.com/ko-kr";
export const GENRANK_HOME = "https://www.genrank.com";
export const genrankQuestion = (slug: string) => `${GENRANK}/q/${encodeURIComponent(slug)}`;
export const genrankEntity = (slug: string) => `${GENRANK}/e/${encodeURIComponent(slug)}`;
