CC ?= cc
CFLAGS = -std=c99 -Wall -Wextra -Werror -pedantic
TEST = build/c/test_expression_parser

.PHONY: test
test: $(TEST)
	./$(TEST)

$(TEST): src/ExpressionParser.c src/ExpressionParser.h tests/test_expression_parser.c
	mkdir -p build/c
	$(CC) $(CFLAGS) -Isrc src/ExpressionParser.c tests/test_expression_parser.c -o $(TEST)
