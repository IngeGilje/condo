copy C:\Websites\condo\scripts\*.js d:scripts\
copy C:\Websites\condo\classes\*.js d:classes\
copy C:\Websites\condo\data\*.* d:data\
copy C:\Websites\condo\icons\*.* d:icons\
copy C:\Websites\condo\images\*.* d:images\
copy C:\Websites\condo\styles\*.* d:styles\
copy C:\Websites\condo\*.html d:
mysqldump -u Inge -p condos > d:backup.sql
REM Sommer--2025