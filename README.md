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
Pages has been enabled and deployed. They introduce strings, functions,
unpacking, errors, loops and tests using examples from this project.

You can also open [`lessons/index.html`](lessons/index.html) locally. The lessons
work offline and do not change or execute the Python parser.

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
Continue with [lesson 2](lessons/lesson-2.html) to visualize the fix and
[lesson 3](lessons/lesson-3.html) to explore character validation.
Follow the published guide while checking out its commits: older versions of the
project may not contain later guide pages locally. Save your changes before
switching commits.

## Publish the lessons

In the GitHub repository, choose **GitHub Actions** under
**Settings → Pages → Build and deployment → Source**. The workflow deploys
`lessons/` when the default branch is updated and can also be run manually
from that branch in the Actions tab.
