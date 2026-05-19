import http from "node:http";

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

server.listen(3000, () => {
  console.log("server started at localhost:3000")
});
