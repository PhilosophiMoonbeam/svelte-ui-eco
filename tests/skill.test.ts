import { Glob } from "bun";
import { expect, test } from "bun:test";
import { realpathSync, statSync } from "node:fs";
import { isAbsolute, join, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const bundle = realpathSync(
  new URL("../skills/svelte-ui-eco/", import.meta.url),
);
const markdown = [
  ...new Glob("**/*.{md,markdown,MD}").scanSync({ cwd: bundle, dot: true }),
].sort();

function inBundle(path: string): boolean {
  const offset = relative(bundle, path);
  return (
    offset !== ".." && !offset.startsWith(`..${sep}`) && !isAbsolute(offset)
  );
}

test("the skill bundle includes its SKILL.md entrypoint", () => {
  expect(markdown).toContain("SKILL.md");
});

for (const source of markdown) {
  test(`${source} resolves local links and images within the skill bundle`, async () => {
    const path = join(bundle, source);
    const base = pathToFileURL(path);
    expect(
      inBundle(realpathSync(path)),
      `${source} escapes the skill bundle`,
    ).toBe(true);

    const failures: string[] = [];
    function check(href: string, image: boolean): undefined {
      if (href.startsWith("//")) return;

      try {
        const url = new URL(href, base);
        if (url.protocol !== "file:") return;
        // Check the packaged resource, not a particular viewer's anchor IDs.
        const target = fileURLToPath(url);
        if (!inBundle(target) || !inBundle(realpathSync(target))) {
          failures.push(`${source}: ${href} escapes the skill bundle`);
        } else if (image && !statSync(target).isFile()) {
          failures.push(`${source}: ${href} does not point to an image file`);
        }
      } catch (error) {
        failures.push(
          `${source}: ${href} cannot be resolved (${String(error)})`,
        );
      }
    }

    Bun.markdown.render(await Bun.file(path).text(), {
      link: (_, { href }) => check(href, false),
      image: (_, { src }) => check(src, true),
    });
    expect(failures).toEqual([]);
  });
}
