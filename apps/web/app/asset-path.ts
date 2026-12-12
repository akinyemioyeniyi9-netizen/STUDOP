// Next Link adds basePath automatically; public assets do not.
export function assetPath(path:string){return (process.env.NEXT_PUBLIC_STUDOP_BASE_PATH||'')+path;}
