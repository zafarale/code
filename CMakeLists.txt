cmake_minimum_required(VERSION 3.16)

project(ExpressionParser C)

enable_testing()

set(CMAKE_C_STANDARD 99)
set(CMAKE_C_STANDARD_REQUIRED ON)
set(CMAKE_C_EXTENSIONS OFF)

add_executable(test_expression_parser
    src/ExpressionParser.c
    tests/test_expression_parser.c
)

target_include_directories(test_expression_parser PRIVATE src)
set_target_properties(test_expression_parser PROPERTIES
    RUNTIME_OUTPUT_DIRECTORY "${CMAKE_SOURCE_DIR}/build/c"
)

add_test(NAME parse_algebraic_equation
    COMMAND test_expression_parser parse_algebraic_equation)
add_test(NAME removes_surrounding_spaces
    COMMAND test_expression_parser removes_surrounding_spaces)
add_test(NAME rejects_incomplete_equations
    COMMAND test_expression_parser rejects_incomplete_equations)
add_test(NAME classify_character
    COMMAND test_expression_parser classify_character)
add_test(NAME parse_expression
    COMMAND test_expression_parser parse_expression)
