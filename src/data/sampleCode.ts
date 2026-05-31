export const SAMPLE_ASM_CODE = `
DATA SEGMENT

    MSG DB 'Hello World!$' ; 别忘$

DATA ENDS

STACK SEGMENT STACK

    DB 100 DUP(?)

STACK ENDS

CODE SEGMENT

    ASSUME CS:CODE, DS:DATA, SS:STACK

START:

    MOV AX, DATA     ; ★ 初始化DS

    MOV DS, AX

LEA DX, MSG      ; 准备参数      09H 这个功能要求DS:DX 指向要输出的字符串首地址

MOV AH, 09H      ; 打印字符串    调用 09H 号功能，也就是打印字符串

INT 21H

MOV AH, 4CH      ; ★ 结束程序

INT 21H

CODE ENDS

    END START
`
