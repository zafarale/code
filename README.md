# Expression parser

Learn Python by building an equation parser, one small step at a time. This
beginner-friendly project pairs hands-on code and tests with interactive lessons
about the Python concepts behind them.

The parser currently splits an equation such as `x + 2 = 10` into its left and
right sides. It does not yet understand or solve the expressions.

## Lessons

[Open the interactive lessons](https://zafarale.github.io/code/) once GitHub
Pages has been enabled and deployed. They introduce strings, functions,
unpacking, errors, loops and tests using examples from this project.

The source pages in [`lessons/`](lessons/) work offline and do not change or
execute the Python parser. To build the pages with highlighted code frames,
install Node.js 20 or newer, then run:

```sh
npm ci
git fetch origin
npm run build
```

Open `dist/lessons/index.html` locally. The generated pages also work offline.
Run `npm test` to check the lesson build.

Code examples in [`lessons/examples.json`](lessons/examples.json) use line ranges
from pinned commits on named remote branches. To add another language, add a
variant to an existing example with its branch, full commit SHA, source path,
line range, language, label and marker metadata. Fetch its branch history before
building. Multiple variants appear as language tabs; the labels in the markers
should match the surrounding explanation. Marker ranges count from the start of
the snippet, while displayed line numbers match the original file.
Keep the configured branches on `origin`: the build fails if a pinned commit is
no longer reachable from its branch.

## Get started

The project uses Python 3.10, [uv](https://docs.astral.sh/uv/), and pytest.
Create the virtual environment and install development dependencies:

```sh
uv sync
```

Source code lives in `src/`, and tests live in `tests/`. Run the tests with:

```sh
uv run pytest
```

For test-driven development, write a failing test, implement the smallest change
that makes it pass, and then refactor.

The lessons explore a whitespace validation bug from an earlier version, then
continue with the [solution to problem 1](lessons/problem-1-solution.html).
Follow the published guide while checking out its commits: older versions of the
project may not contain later guide pages locally. Save your changes before
switching commits.

## Publish the lessons

In the GitHub repository, choose **GitHub Actions** under
**Settings → Pages → Build and deployment → Source**. The workflow deploys
the built pages when the default branch is updated and can also be run manually
from that branch in the Actions tab. The build fetches branch history to read
the pinned examples; changing a language branch alone does not deploy the site.
