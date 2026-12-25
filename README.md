# Expression parser

Learn Python by building an equation parser, one small step at a time. This
beginner-friendly project pairs hands-on code and tests with interactive lessons
about the Python concepts behind them.

The parser currently splits an equation such as `x + 2 = 10` into its left and
right sides. A separate `parse_expression` check accepts ASCII letters, digits,
`+`, `-`, and ASCII whitespace, and raises `ValueError` for other characters.
It does not check expression syntax or solve equations. The equation parser
does not yet call this check.

## Lessons

[Open the interactive lessons](https://zafarale.github.io/code/) once GitHub
Pages has been enabled and deployed. They introduce programming ideas using
Python and C examples. Choose a language in a code example; the explanations
and checkout instructions follow that choice.

The source pages in [`lessons/`](lessons/) do not change or execute either
parser. Build the pages to enable language switching and highlighted code
frames. Install Node.js 20 or newer, then run:

```sh
npm ci
git fetch origin python c
npm run build
```

Open `dist/lessons/index.html` locally. The generated pages also work offline.
Run `npm test` to check the lesson build.

Code examples in [`lessons/examples.json`](lessons/examples.json) use line ranges
from pinned commits on named remote branches. To add another language, add a
variant to an existing example with its branch, full commit SHA, source path,
line range, language, label and marker metadata. Fetch its branch history before
building. Multiple variants appear as language tabs; the labels in the markers
should match the surrounding explanation. To synchronize a new language across
the lesson, add its language-specific explanations on both pages and include
its label in `lessons/example-tabs.js`. Marker ranges
count from the start of the snippet, while displayed line numbers match the original file.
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

For the C version, save your changes, run `git fetch origin c`, then
`git switch c` and `make test`.

For test-driven development, write a failing test, implement the smallest change
that makes it pass, and then refactor.

The lessons explore a whitespace validation bug from an earlier version, then
continue with the [solution to problem 1](lessons/problem-1-solution.html).
Continue with [lesson 2](lessons/lesson-2.html) to visualize the fix and
[lesson 3](lessons/lesson-3.html) to explore character validation.
Follow the published guide while checking out its commits: older versions of the
project may not contain later guide pages locally. Save your changes before
switching commits.

## Publish the lessons

In the GitHub repository, choose **GitHub Actions** under
**Settings → Pages → Build and deployment → Source**. The workflow deploys
the built pages when the default branch is updated and can also be run manually
from that branch in the Actions tab. The build fetches branch history to read
the pinned examples; changing a language branch alone does not deploy the site.
