import { createRequestHandler } from "@react-router/express";
import express, { type Application } from "express";
import logger from "script/color-text";
import network from "script/network";
import app from "server/app";
import PORT from "server/env";

const networkValue = network()
// On stocke la valeur pour éviter les appels multiples
const Network: string = networkValue ? `http://${networkValue}:${PORT}` : "";

if (process.env.NODE_ENV === "production") {
    app.use(express.static("build/client"));
    app.use(
        createRequestHandler({
            // @ts-expect-error - Vite gère l'import, mais TS peut bloquer sur le chemin build
            build: await import("./build/server/index.js"),
        }),
    );
} else {
    console.log('Server démarré en développement');

    const vite = await import("vite");
    const viteDevServer = await vite.createServer({
        server: { middlewareMode: true },
    });

    app.use(viteDevServer.middlewares);
    app.use(
        createRequestHandler({
            // @ts-expect-error - Module virtuel spécifique à React Router/Vite
            build: () =>
                viteDevServer.ssrLoadModule("virtual:react-router/server-build"),
        }),
    );
}

app.listen(PORT, '0.0.0.0', () => {
    logger.blue(`Localhost : `, `http://localhost:${PORT}`);
    if (Network) logger.cyan("Network : ", Network);
});