CC ?= cc
CFLAGS = -std=c99 -Wall -Wextra -Werror -pedantic
TEST = ../build/c/test_expression_parser

.PHONY: test
test: $(TEST)
	./$(TEST)

$(TEST): expression_parser.c expression_parser.h test_expression_parser.c
	mkdir -p ../build/c
	$(CC) $(CFLAGS) expression_parser.c test_expression_parser.c -o $(TEST)
