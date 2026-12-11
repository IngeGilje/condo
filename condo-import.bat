copy e:\scripts\*.js c:\Websites\condo\scripts\
copy e:\classes\*class.* c:\Websites\condo\classes\
copy e:\data\*.* c:\Websites\condo\data\
copy e:\icons\*.* c:\Websites\condo\icons\
copy e:\images\*.* c:\Websites\condo\images\
copy e:\styles\*.css c:\Websites\condo\styles\
copy e:\*.html c:\Websites\condo\
mysql -u Inge -p condos < e:\backup.sql
REM Vinter-2025
del /Q e:\scripts\*.js
del /Q e:\classes\*.js
del /Q e:\data\*.* 
del /Q e:\icons\*.* 
del /Q e:\images\*.* 
del /Q e:\styles\*.css
del /Q e:\*.html
del e:\backup.sql