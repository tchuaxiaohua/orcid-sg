// Netlify Function:figshare 签名实时反代
// GET /.netlify/functions/sig?k=<SECRET>&f=<文件id>
// 实时向 ndownloader 要 302,把 S3 签名地址透传给调用方(node1 下载器)
const SECRET = "d207710b626be07e";

export default async (req) => {
  const u = new URL(req.url);
  if (u.searchParams.get("k") !== SECRET) {
    return new Response("not found", { status: 404 });
  }
  const fid = u.searchParams.get("f") || "";
  if (!/^\d+$/.test(fid)) {
    return new Response("bad fid", { status: 400 });
  }
  const up = await fetch("https://ndownloader.figshare.com/files/" + fid, {
    redirect: "manual",
    headers: { "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) Chrome/131.0" },
  });
  const loc = up.headers.get("location");
  if (!loc) {
    return new Response("upstream " + up.status, { status: 502 });
  }
  return new Response(null, { status: 302, headers: { Location: loc } });
};
