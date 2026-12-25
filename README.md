# Expression parser

Learn C by building an equation parser, one small step at a time. This
beginner-friendly project pairs hands-on code and tests with interactive lessons.

The parser currently splits an equation such as `x + 2 = 10` into its left and
right sides. A separate `parse_expression` check accepts ASCII letters, digits,
`+`, `-`, and ASCII whitespace, and rejects other characters. It returns a
boolean and does not check expression syntax or solve equations. The equation
parser does not yet call this check.

## Lessons

[Open the interactive lessons](https://zafarale.github.io/code/) once GitHub
Pages has been enabled and deployed. The existing guide introduces Python; C
examples can be added from this branch.

The source pages in [`lessons/`](lessons/) work offline and do not change or
execute the parser. To build the pages with highlighted code frames,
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

The project uses a C99 compiler and `make`. Source code lives in `src/`, and
tests live in `tests/`. Run the C tests with:

```sh
make test
```

For clangd in VS Code, `compile_flags.txt` supplies the C standard and header
search path. Keep these flags consistent with the `Makefile`.

In VS Code, open the Run and Debug panel and choose **C: run parser tests**.
This builds and runs `build/c/test_expression_parser`. The default test task is
also available with **Terminal → Run Task → C: run tests**.

With CMake Tools installed, open the Testing panel to see each C test as an
individual green run button. CMake Tools uses `CMakeLists.txt` and CTest.

`parse_equation` returns `true` for a valid equation and fills an array of four
values: left start, left length, right start and right length. These indexes
refer to the unchanged input. On failure it returns `false` and leaves the
array unchanged. Like the Python parser, it requires exactly one `=` and rejects
empty sides after trimming. This lesson assumes ordinary spaces: the C parser
does not trim tabs or newlines, unlike Python's `strip()`. We also assume the
input is a valid C string whose length fits in an `int`, and that the output
array has four elements.

For test-driven development, write a failing test, implement the smallest change
that makes it pass, and then refactor.

The Python lessons explore a whitespace validation bug from an earlier version,
then continue with the [solution to problem 1](lessons/problem-1-solution.html).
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
