import { join } from "node:path";

/**
 * The frontend's folder, from the working directory rather than this file.
 *
 * Every way the app runs starts at the repository root (`WORKDIR /app` in the
 * image, `bun run dev`, `bun test`). `import.meta.url` does not survive
 * `bun compile`: inside the executable it is a `/$bunfs/` path with no
 * `frontend/` beside it.
 */
export const FRONTEND_DIR = join(process.cwd(), "frontend");
export const FRONTEND_DIST = join(FRONTEND_DIR, "dist");
