import "dotenv/config";
import http from "node:http";

const port = Number(process.env.PORT ?? 3000);

const server = http.createServer((req, res) => {
  res.writeHead(200, {
    "Content-Type": "application/json",
  });

  res.end(
    JSON.stringify({
      message: "Hello, App!!"
    }),
  );
});

server.listen(port, () => {
  console.log(`server started at localhost:${port}`);
});
