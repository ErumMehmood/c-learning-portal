// Add lessons at the end. Keep IDs stable so saved work stays connected.
const lessons=[
{
 title:'Your first C program', goal:'Follow two numbers from the keyboard into memory, then onto the screen.',
 notes:'Imagine a variable as a labelled box. An int holds a whole number. The question mark means no value has been assigned yet. Choose Next step to follow the highlighted statement.',
 steps:[
 ['int n1, n2, sum;', ['?','?','?'],'','Declare three integer variables.'],
 ['printf("Enter two numbers : ");',['?','?','?'],'Enter two numbers : ','The prompt appears. The boxes stay the same.'],
 ['scanf("%d %d", &n1, &n2);',[5,3,'?'],'Enter two numbers : 5 3','The user types 5 and 3. Each & tells scanf where to store a number.'],
 ['sum = n1 + n2;',[5,3,8],'Enter two numbers : 5 3','Read the two boxes and store 5 + 3 in sum.'],
 ['printf("Sum of two numbers = %d\\n", sum);',[5,3,8],'Enter two numbers : 5 3\nSum of two numbers = 8','The %d placeholder displays 8. The newline moves the cursor down.'],
 ['return 0;', ['—','—','—'],'Enter two numbers : 5 3\nSum of two numbers = 8','The program ends successfully. The local variables no longer exist.']
 ],
 reference:[['Code','Purpose'],['#include <stdio.h>','Makes printf and scanf available.'],['main','Execution starts here. Braces enclose the body.'],[';','Ends a statement.'],['=','Stores the result on the right in the variable on the left.']],
 tasks:[
 ['Trace the boxes','The user enters 7 4. Use ? for an unassigned value.','', ['After|n1|n2|sum','Declaration|?|?|?','Input|7|4|?','Addition|7|4|11']],
 ['Complete the code','Replace each blank. Read two numbers, add them and display the sum.','scanf("%d %d", ____, ____);\nsum = ____ + ____;\nprintf("%d", ____);',null,'Use & for input. Print the value of sum.'],
 ['Find three errors','Fix the input, the end of the calculation and the value displayed.','scanf("%d %d", n1, &n2);\nsum = n1 + n2\nprintf("%d", n1);',null,'Check the address of n1, the semicolon and the printf argument.'],
 ['Subtract two numbers','Read two integers. Subtract the second from the first. Test 9 4 and 4 9. Draw the steps on the board.','',null,'Store n1 - n2 in difference.']
 ]},
{
 title:'Types & variables',goal:'Choose a type for a count, a decimal value or a single character.',
 notes:'A variable name tells you what the value means. Its type determines what it can store. A char holds one character, including a digit such as \'6\'. Use single quotes for a character. Use double quotes for a message.',
 code:'int books = 4;\nfloat price = 2.50f;\nchar shelf = \'B\';\nprintf("%c\\n", shelf);\nprintf("%.2f\\n", books * price);',output:'B\n10.00',
 reference:[['Type','Example','Format','Typical size'],['int','4','%d','Often 4 bytes'],['float','2.50','%f','Often 4 bytes'],['char',"'B'",'%c','1 byte']],
 extra:'The sizes of int and float depend on the system. %.2f prints two decimal places. A plain %f prints six by default. Use // for a line comment or /* ... */ for a block comment. Changing a variable leaves an earlier calculation stored until you calculate it again.',
 tasks:[
 ['Decimal addition','Correct three errors so the program prints the total.','float price1 = 5.5;\nfloat price2 = 2.5\nfloat total = price1 + price2;\nprintf("%d\\n", Total);',null,'Check the semicolon, format and capital letter.'],
 ['Three characters','Correct three errors to print H, 6 and % on separate lines.',"char letter = H;\nchar digit = '6';\nchar symbol = '%';\nprintf(\"%c\\n\", letter)\nprintf(\"%c\\n\", digit);\nprintf(\"%f\\n\", symbol);",null,'Check quotes, punctuation and the character format.'],
 ['Changing values','Predict the four output lines.','int a=3, b=7, sum=a+b;\nprintf("%d\\n",sum);\na=10;\nprintf("%d\\n",sum);\nsum=a+b;\nprintf("%d\\n",sum);\nsum=20+a+b;\nprintf("%d\\n",sum);','10\n10\n17\n37','When does sum get a new value?'],
 ['Comments and line breaks','Predict the output exactly.','float a=2.5, b=1.5;\n// printf("Hello");\nprintf("%f\\n",a+b);\nprintf("%c",\'B\');\nprintf("%c\\n",\'%\');\n/* printf("Finished"); */','4.000000\nB%'],
 ['Shopping total','A notebook costs 4.50 and a pen costs 1.50. Print their total. Change the pen price to 2.50, recalculate and print again. Add a comment.'],
 ['Quiz scores','Add 8 and 7. Display the total and grade B. Add 5 bonus marks, change the grade to A and display both again. Draw a flowchart.']
 ]},
{
 title:'Input & calculations',goal:'Read values with scanf and turn everyday problems into expressions.',
 notes:'Choose a separate name for each input and result. Use & before each variable in scanf. A space before %c skips a newline left by earlier input. Multiplication groups before addition.',
 code:'int loose, boxes, perBox;\nscanf("%d %d %d", &loose, &boxes, &perBox);\nint total = loose + boxes * perBox;\nprintf("Pencils = %d\\n", total);',input:'3 2 5', output:'Pencils = 13',
 reference:[['Information','Declaration','Input'],['Count','int count;','scanf("%d", &count);'],['Weight','float kg;','scanf("%f", &kg);'],['Row letter','char row;','scanf(" %c", &row);']],
 tasks:[
 ['Packing a parcel','Correct both declarations for 4 items weighing 2.75 kg.','float itemCount;\nint parcelWeight;\nscanf("%d", &itemCount);\nscanf("%f", &parcelWeight);',null,'A count is whole. Weight may contain a decimal.'],
 ['Cinema seat','Fix both input statements. Test with C 12.','char row;\nint seatNumber;\nscanf(" %d", &row);\nscanf("%d", seatNumber);\nprintf("%c%d", row, seatNumber);',null,'Use a character format and provide both addresses.'],
 ['Counting pencils','Use the example with input 4 3 5. Fill the boxes.','',['Stage|loose|boxes|perBox|total','After calculation|4|3|5|19']],
 ['Café order','Predict both lines for input 2.50 3 B.','float price; int cups; char table;\nscanf("%f %d", &price, &cups);\nscanf(" %c", &table);\nprintf("Table %c\\n",table);\nprintf("Bill = %.2f\\n",1.00 + price*cups);','Table B\nBill = 8.50'],
 ['Library shelf','Read a shelf letter, original count, packs and books per pack. Print the shelf and new count. Test H 6 2 4 and H 6 0 4.'],
 ['Loose pencils and boxes','Predict the output.','int loose=2, boxes=3, perBox=4;\nprintf("Total pencils = %d", loose + boxes * perBox);','Total pencils = 14'],
 ['Red and blue pencils','Read two pencil counts and print their sum. Test with 4 red and 3 blue pencils.']
 ]},
{
 title:'Arithmetic expressions',goal:'Break longer expressions into one calculation per line.',
 notes:'Substitute the values first. Start inside parentheses. Group *, / and % from left to right, then + and - from left to right. Store the answer after the calculation.',
 reference:[['Operation','Example','Result'],['Multiply','3 * 4','12'],['Integer division','9 / 2','4'],['Decimal division','9.0 / 2','4.5'],['Remainder','9 % 2','1'],['Add or subtract','12 - 4 + 1','9']],
 extra:'Integer division drops the fractional part before assignment, even in float x = 9 / 2. Use integers for %. The divisor must be nonzero. Compare 4 + 3 * 2 = 10 with (4 + 3) * 2 = 14. For 20 / 5 * 2, divide first to get 4, then multiply to get 8.',
 worked:['12 + 5 * 2 - 12 % 5','12 + 10 - 12 % 5','12 + 10 - 2','22 - 2','20'],
 tasks:[
 ['Two numbers','Predict all three lines.','int a=8,b=3;\nprintf("%d\\n",a+b);\nprintf("%d\\n",a-b);\nprintf("%d\\n",a*b);','11\n5\n24'],
 ['Parentheses','Predict both results.','int a=4,b=5,c=2;\nprintf("%d\\n",a+b*c);\nprintf("%d\\n",(a+b)*c);','14\n18'],
 ['Share pencils','How many per student and how many left?','int pencils=17, students=5;\nprintf("%d\\n", pencils/students);\nprintf("%d\\n", pencils%students);','3\n2'],
 ['Equal precedence','Record the first result and the final result.','',['Expression|First result|Final value','24 / 6 * 2|4|8','24 - 6 + 2|18|20']],
 ['Changing b','Record the values after each calculation.','int a=5,b=2,c=3;\nint result=a+b*c;\nb=4;\nresult=a+b*c;',['Stage|a|b|c|result','First|5|2|3|11','Second|5|4|3|17']],
 ['Four variables','Simplify one operation per row.','int a=20,b=3,c=4,d=2;\nint result=a+b*c-a/d;\nprintf("%d",result);',11,'Start with multiplication and division.',4],
 ['Parentheses and remainder','Show all six operations.','int a=18,b=6,c=4,d=5;\nprintf("%d",(a+b)/c+d*2-a%d);',13,'Start with a + b.',6],
 ['Delivery fee','Use input 2.50 4 1.50. Predict both lines.','float p,d; int q;\nscanf("%f %d %f",&p,&q,&d);\nprintf("%.2f\\n",p*q+d);\nprintf("%.2f\\n",(p+d)*q);','11.50\n16.00'],
 ['Books remaining','Read the initial count, additions and loans. Print how many remain. Test 12 5 3.'],
 ['Buying notebooks','Read unit price, quantity and delivery. Add the delivery charge once. Print two decimal places. Test 2.50 4 1.00.'],
 ['Sharing sweets','Read sweets and children. Print each share and the remainder. Test 14 4. Use at least one child.'],
 ['Average marks','Read two marks. Add them in parentheses and divide by 2.0. Print two decimal places. Test 7 8.']
 ]},
{
 title:'Decisions in C',goal:'Use comparisons, if and else to choose a path.',
 notes:'A comparison gives 1 for true and 0 for false. Use = to assign and == to compare. Arithmetic groups before comparisons. Use an if block for an action that happens only when the condition is true. Add else for the other outcome.',
 reference:[['Test','Meaning','Example'],['> or <','Greater or smaller','10 > 5 gives 1'],['>= or <=','Include equality','50 >= 50 gives 1'],['==','Equal','5 == 3 gives 0'],['!=','Different','5 != 3 gives 1']],
 extra:'For 5 + 3 * 2 > 10, multiply to get 6, add to get 11, then compare 11 > 10. The result is 1.',
 code:'int marks;\nscanf("%d", &marks);\nif (marks >= 50) {\n    printf("Pass");\n} else {\n    printf("Fail");\n}',decision:true,
 tasks:[
 ['Arithmetic review','Predict four output lines.','int a=10,b=4,c=2;\nprintf("%d\\n",a+b*c);\nprintf("%d\\n",(a+b)*c);\nprintf("%d\\n",a-b/c);\nprintf("%d\\n",a%b+c);','18\n28\n8\n4'],
 ['Trace five operations','Show your working.','int a=20,b=5,c=3,d=2;\nprintf("%d",a+b*c-a/d+4);',29,'Evaluate b*c and a/d.',5],
 ['Trace six operations','Show your working.','int a=15,b=4,c=2,d=3;\nprintf("%d",(a+d)/c+b*d-a%b);',18,'What is the remainder of 15 divided by 4?',6],
 ['Chocolate bill','Correct four errors.','float price\nint quantity;\nfloat total;\nscanf("%f",price);\nscanf("%d",&quantity);\ntotal=price*Quantity;\nprintf("%d",total);',null,'Check punctuation, address, capitalisation and format.'],
 ['True or false','Use a=12, b=6, c=3. Type true or false and the numeric result.','',['Expression|True or false|Output','a > b|true|1','b < c|false|0','a == 12|true|1','b != 6|false|0','a >= 12|true|1','c <= b|true|1','a + b > 15|true|1','b * c == 18|true|1','a / c > b|false|0','a % b == 0|true|1']],
 ['A single if','Write the complete output for age 15. Try changing it to 18.','int age=15;\nif(age>=18){\n    printf("You are an adult\\n");\n}\nprintf("Thank you");','Thank you','The final printf runs every time.'],
 ['Compare two numbers','Predict the message.','int a=8,b=12;\nif(a>b) printf("First is greater");\nelse printf("First is smaller or equal");','First is smaller or equal'],
 ['Arithmetic and decisions','Predict the message.','int a=5,b=3,c=2;\nint result=a+b*c;\nif(result>10) printf("Large number");\nelse printf("Small number");','Large number'],
 ['Check for ten','Correct three errors. Test with 10 and 8.','int number;\nscanf("%d",number);\nif(number=10){\n    printf("Equal")\n} else {\n    printf("Not Equal");\n}',null,'Check &, == and the missing semicolon.'],
 ['Positive or non-positive','Read an integer. Print Positive if it exceeds zero, otherwise Zero or negative. Test 5, -3 and 0.'],
 ['Compare two inputs','Read two integers. Report whether the first is greater or the second is greater or equal. Test 10 5, 4 9 and 7 7.'],
 ['Shopping budget','Read a price and quantity. Print Within budget for a total of 20 or less, otherwise Over budget. Test 2.50 8 and 2.50 9.'],
 ['Even or odd','Read one integer. Test its remainder when divided by 2. Print Even or Odd. Try 15, 20, 9 and 0.','',null,'Use number % 2 == 0.']
 ]}
]
