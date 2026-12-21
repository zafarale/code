# C equation parser

Run the tests with a C99 compiler and `make`:

```sh
make -C c test
```

`parse_equation` splits a writable string in place. On success, the two output
pointers refer into that string; keep it alive while using them. On failure it
returns `false`, and callers must not use the output pointers. The input may
have been modified.

Whitespace uses C's `isspace`; Python's `strip()` supports a broader set of
Unicode whitespace. The starter and fixed implementations are separate commits.
