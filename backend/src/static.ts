import { join } from "node:path";
import { DependencyContainer, injectable } from "tsyringe";
import { REQUEST, STORAGE_PROVIDER } from "./fx/keys.js";
import { Router, type ScopedRequest } from "./fx/router.js";
import { FRONTEND_DIST } from "./paths.js";
import { FilesystemStorage } from "./providers/Storage/FilesystemClient.js";

@injectable()
export class Static {
  async legal() {
    return Bun.file(join(FRONTEND_DIST, "legal.md"));
  }

  // /backup only makes sense for FilesystemStorage (local dev). With any
  // cloud storage backend, getBackupLink() returns a real signed URL and
  // nothing routes through here.
  async backup(container: DependencyContainer) {
    const storage = container.resolve(STORAGE_PROVIDER);
    if (!(storage instanceof FilesystemStorage)) {
      return new Response("Not found", { status: 404 });
    }

    const { query } = container.resolve<ScopedRequest>(REQUEST);
    const filename = await storage.getBackupFilename(
      typeof query["key"] === "string" ? query["key"] : undefined,
    );

    if (!filename) {
      return new Response("Not found", { status: 404 });
    }

    return Bun.file(filename);
  }
}

Router.register(Static, "legal", {
  path: "/legal",
  method: "GET",
  authenticate: false,
});
Router.register(Static, "backup", {
  path: "/backup",
  method: "GET",
  authenticate: false,
});
