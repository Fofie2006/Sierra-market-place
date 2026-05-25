@echo off 
echo Creating Sierra Leone Marketplace Backend Files... 
 
REM Create main server file 
if not exist server.js type nul > server.js 
 
REM Create config files 
if not exist config\db.js type nul > config\db.js 
 
REM Create model files 
if not exist models\userModel.js type nul > models\userModel.js 
if not exist models\productModel.js type nul > models\productModel.js 
if not exist models\serviceModel.js type nul > models\serviceModel.js 
 
REM Create middleware files 
if not exist middleware\authMiddleware.js type nul > middleware\authMiddleware.js 
 
REM Create controller files 
if not exist controllers\authController.js type nul > controllers\authController.js 
if not exist controllers\productController.js type nul > controllers\productController.js 
if not exist controllers\serviceController.js type nul > controllers\serviceController.js 
if not exist controllers\chatController.js type nul > controllers\chatController.js 
 
REM Create route files 
if not exist routes\authRoutes.js type nul > routes\authRoutes.js 
if not exist routes\productRoutes.js type nul > routes\productRoutes.js 
if not exist routes\serviceRoutes.js type nul > routes\serviceRoutes.js 
if not exist routes\chatRoutes.js type nul > routes\chatRoutes.js 
 
REM Create database schema file 
if not exist database-schema.sql type nul > database-schema.sql 
 
REM Create package.json if it doesn't exist 
if not exist package.json ( 
  echo { 
  echo   "name": "sierra-leone-marketplace-backend", 
  echo   "version": "1.0.0", 
  echo   "description": "Backend API for Sierra Leone Marketplace Platform", 
  echo   "main": "server.js", 
  echo   "scripts": { 
  echo     "start": "node server.js", 
  echo     "dev": "nodemon server.js" 
  echo   }, 
  echo   "dependencies": { 
  echo     "express": "^4.18.2", 
  echo     "mssql": "^10.0.1", 
  echo     "bcrypt": "^5.1.1", 
  echo     "jsonwebtoken": "^9.0.2", 
  echo     "cors": "^2.8.5", 
  echo     "body-parser": "^1.20.2", 
  echo     "dotenv": "^10.0.0", 
  echo     "express-validator": "^6.14.2" 
  echo   }, 
  echo   "devDependencies": { 
  echo     "nodemon": "^2.0.22" 
  echo   } 
  echo } 
) 
 
echo All files created successfully! 
echo. 
echo Next steps: 
echo 1. Open each file and paste the code from the instructions 
echo 2. Update the .env file with your database credentials 
echo 3. Run: npm install 
echo 4. Run: npm run dev 
pause 
