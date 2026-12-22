-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: localhost    Database: condos
-- ------------------------------------------------------
-- Server version	8.0.43

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `accounts`
--

DROP TABLE IF EXISTS `accounts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `accounts` (
  `accountId` int NOT NULL AUTO_INCREMENT,
  `deleted` varchar(1) DEFAULT NULL,
  `condominiumId` int DEFAULT NULL,
  `user` varchar(50) DEFAULT NULL,
  `lastUpdate` varchar(40) DEFAULT NULL,
  `name` varchar(45) NOT NULL,
  `fixedCost` varchar(1) DEFAULT NULL,
  PRIMARY KEY (`accountId`),
  KEY `condominiumId` (`condominiumId`),
  CONSTRAINT `accounts_ibfk_1` FOREIGN KEY (`condominiumId`) REFERENCES `condominiums` (`condominiumId`)
) ENGINE=InnoDB AUTO_INCREMENT=76 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `appartments`
--

DROP TABLE IF EXISTS `appartments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `appartments` (
  `appartmentId` int NOT NULL AUTO_INCREMENT,
  `deleted` varchar(1) DEFAULT NULL,
  `condominiumId` int DEFAULT NULL,
  `user` varchar(45) DEFAULT NULL,
  `lastUpdate` varchar(45) DEFAULT NULL,
  `name` varchar(45) NOT NULL,
  `street` varchar(45) NOT NULL,
  `address2` varchar(45) DEFAULT NULL,
  `postalCode` varchar(4) NOT NULL,
  `city` varchar(45) NOT NULL,
  `squareMeters` int DEFAULT '0',
  PRIMARY KEY (`appartmentId`),
  KEY `condominiumId` (`condominiumId`),
  CONSTRAINT `appartments_ibfk_1` FOREIGN KEY (`condominiumId`) REFERENCES `condominiums` (`condominiumId`)
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `bankaccounts`
--

DROP TABLE IF EXISTS `bankaccounts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bankaccounts` (
  `bankAccountId` int NOT NULL AUTO_INCREMENT,
  `deleted` varchar(1) DEFAULT NULL,
  `condominiumId` int DEFAULT NULL,
  `user` varchar(50) DEFAULT NULL,
  `lastUpdate` varchar(40) DEFAULT NULL,
  `bankAccount` varchar(11) NOT NULL,
  `name` varchar(45) NOT NULL,
  `openingBalance` int DEFAULT NULL,
  `openingBalanceDate` int DEFAULT NULL,
  `closingBalance` int DEFAULT NULL,
  `closingBalanceDate` int DEFAULT NULL,
  PRIMARY KEY (`bankAccountId`),
  KEY `condominiumId` (`condominiumId`),
  CONSTRAINT `bankaccounts_ibfk_1` FOREIGN KEY (`condominiumId`) REFERENCES `condominiums` (`condominiumId`)
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `budgets`
--

DROP TABLE IF EXISTS `budgets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `budgets` (
  `budgetId` int NOT NULL AUTO_INCREMENT,
  `deleted` varchar(1) DEFAULT NULL,
  `condominiumId` int DEFAULT NULL,
  `user` varchar(50) DEFAULT NULL,
  `lastUpdate` varchar(40) DEFAULT NULL,
  `accountId` int DEFAULT NULL,
  `amount` int DEFAULT NULL,
  `year` int NOT NULL,
  `text` varchar(45) DEFAULT NULL,
  PRIMARY KEY (`budgetId`),
  KEY `condominiumId` (`condominiumId`),
  KEY `accountId` (`accountId`),
  CONSTRAINT `budgets_ibfk_1` FOREIGN KEY (`condominiumId`) REFERENCES `condominiums` (`condominiumId`),
  CONSTRAINT `budgets_ibfk_2` FOREIGN KEY (`accountId`) REFERENCES `accounts` (`accountId`)
) ENGINE=InnoDB AUTO_INCREMENT=111 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `commoncosts`
--

DROP TABLE IF EXISTS `commoncosts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `commoncosts` (
  `commonCostId` int NOT NULL AUTO_INCREMENT,
  `deleted` varchar(1) DEFAULT 'N',
  `condominiumId` int DEFAULT NULL,
  `user` varchar(45) DEFAULT NULL,
  `lastUpdate` varchar(45) DEFAULT NULL,
  `year` int DEFAULT NULL,
  `commonCostSquareMeter` int DEFAULT NULL,
  `fixedCostCondo` int DEFAULT NULL,
  PRIMARY KEY (`commonCostId`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `condominiums`
--

DROP TABLE IF EXISTS `condominiums`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `condominiums` (
  `condominiumId` int NOT NULL AUTO_INCREMENT,
  `deleted` varchar(1) DEFAULT NULL,
  `user` varchar(50) DEFAULT NULL,
  `lastUpdate` varchar(40) DEFAULT NULL,
  `name` varchar(45) NOT NULL,
  `street` varchar(45) NOT NULL,
  `address2` varchar(45) DEFAULT NULL,
  `postalCode` varchar(4) NOT NULL,
  `city` varchar(45) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `email` varchar(45) DEFAULT NULL,
  `incomeRemoteHeatingAccountId` int DEFAULT NULL,
  `paymentRemoteHeatingAccountId` int DEFAULT NULL,
  `commonCostAccountId` int DEFAULT NULL,
  `organizationNumber` varchar(9) DEFAULT NULL,
  `importPath` varchar(100) DEFAULT NULL,
  `fromMonth` int DEFAULT NULL COMMENT 'From month for financial year (mm)',
  `toMonth` int DEFAULT NULL COMMENT 'To month for finacial year (mm)',
  PRIMARY KEY (`condominiumId`)
) ENGINE=InnoDB AUTO_INCREMENT=48 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `dues`
--

DROP TABLE IF EXISTS `dues`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dues` (
  `dueId` int NOT NULL AUTO_INCREMENT,
  `deleted` varchar(1) DEFAULT NULL,
  `condominiumId` int DEFAULT NULL,
  `user` varchar(50) DEFAULT NULL,
  `lastUpdate` varchar(40) DEFAULT NULL,
  `appartmentId` int DEFAULT NULL,
  `accountId` int DEFAULT NULL,
  `amount` int DEFAULT NULL,
  `date` int DEFAULT NULL,
  `kilowattHour` int DEFAULT '0',
  `text` varchar(45) NOT NULL,
  `projectId` int DEFAULT NULL,
  PRIMARY KEY (`dueId`)
) ENGINE=InnoDB AUTO_INCREMENT=1047 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `emptycalendars`
--

DROP TABLE IF EXISTS `emptycalendars`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `emptycalendars` (
  `emptyCalendarId` int NOT NULL AUTO_INCREMENT,
  `deleted` varchar(1) DEFAULT 'N',
  `condominiumId` int DEFAULT NULL,
  `user` varchar(45) DEFAULT NULL,
  `lastUpdate` varchar(45) DEFAULT NULL,
  `appartmentId` int DEFAULT NULL,
  `date` int DEFAULT NULL,
  `residualWaste` varchar(1) DEFAULT 'N',
  `paper` varchar(1) DEFAULT 'N',
  `food` varchar(1) DEFAULT 'N',
  `plastic` varchar(1) DEFAULT 'N',
  `christmasTree` varchar(1) DEFAULT 'N',
  PRIMARY KEY (`emptyCalendarId`)
) ENGINE=InnoDB AUTO_INCREMENT=54 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `news`
--

DROP TABLE IF EXISTS `news`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `news` (
  `newsId` int NOT NULL AUTO_INCREMENT,
  `deleted` varchar(1) DEFAULT 'N',
  `condominiumId` int DEFAULT NULL,
  `user` varchar(45) DEFAULT NULL,
  `lastUpdate` varchar(45) DEFAULT NULL,
  `title` varchar(255) DEFAULT NULL,
  `content` varchar(5120) DEFAULT NULL,
  `image` varchar(45) DEFAULT NULL,
  `date` int DEFAULT NULL,
  `userId` int DEFAULT NULL,
  PRIMARY KEY (`newsId`)
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `projects`
--

DROP TABLE IF EXISTS `projects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `projects` (
  `projectId` int NOT NULL AUTO_INCREMENT,
  `deleted` varchar(1) DEFAULT 'N',
  `condominiumId` int DEFAULT NULL,
  `user` varchar(45) DEFAULT NULL,
  `lastUpdate` varchar(45) DEFAULT NULL,
  `name` varchar(45) DEFAULT NULL,
  `accountId` int DEFAULT NULL,
  `amount` int DEFAULT '0',
  PRIMARY KEY (`projectId`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `remoteheatingprices`
--

DROP TABLE IF EXISTS `remoteheatingprices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `remoteheatingprices` (
  `remoteHeatingPriceId` int NOT NULL AUTO_INCREMENT,
  `deleted` varchar(1) DEFAULT 'N',
  `condominiumId` int DEFAULT NULL,
  `user` varchar(45) DEFAULT NULL,
  `lastUpdate` varchar(45) DEFAULT NULL,
  `year` int DEFAULT NULL,
  `priceKilowattHour` int DEFAULT NULL,
  PRIMARY KEY (`remoteHeatingPriceId`),
  UNIQUE KEY `condominiumId` (`condominiumId`,`deleted`,`year`),
  UNIQUE KEY `condominiumId_2` (`condominiumId`,`deleted`,`year`),
  UNIQUE KEY `condominiumId_3` (`condominiumId`,`deleted`,`year`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `remoteheatings`
--

DROP TABLE IF EXISTS `remoteheatings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `remoteheatings` (
  `remoteHeatingId` int NOT NULL AUTO_INCREMENT,
  `deleted` varchar(1) DEFAULT 'N',
  `condominiumId` int DEFAULT '0',
  `user` varchar(45) DEFAULT NULL,
  `lastUpdate` varchar(45) DEFAULT NULL,
  `appartmentId` int DEFAULT '0',
  `date` int DEFAULT '0',
  `kilowattHour` int DEFAULT '0',
  `amount` int DEFAULT '0',
  `text` varchar(45) DEFAULT NULL,
  PRIMARY KEY (`remoteHeatingId`)
) ENGINE=InnoDB AUTO_INCREMENT=55 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Remote Heating table';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `suppliers`
--

DROP TABLE IF EXISTS `suppliers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `suppliers` (
  `supplierId` int NOT NULL AUTO_INCREMENT,
  `deleted` varchar(1) DEFAULT NULL,
  `condominiumId` int DEFAULT NULL,
  `user` varchar(45) NOT NULL,
  `lastUpdate` varchar(40) DEFAULT NULL,
  `name` varchar(45) NOT NULL,
  `street` varchar(45) NOT NULL,
  `address2` varchar(45) DEFAULT NULL,
  `postalCode` varchar(4) NOT NULL,
  `city` varchar(45) NOT NULL,
  `email` varchar(45) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `bankAccount` varchar(11) DEFAULT '',
  `accountId` int DEFAULT '0',
  `amountAccountId` int DEFAULT '0',
  `amount` int DEFAULT NULL,
  `textAccountId` int DEFAULT '0',
  `text` varchar(45) DEFAULT '',
  PRIMARY KEY (`supplierId`),
  KEY `accountId` (`accountId`),
  KEY `condominiumId` (`condominiumId`),
  CONSTRAINT `suppliers_ibfk_2` FOREIGN KEY (`condominiumId`) REFERENCES `condominiums` (`condominiumId`)
) ENGINE=InnoDB AUTO_INCREMENT=40 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `transactions`
--

DROP TABLE IF EXISTS `transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `transactions` (
  `transactionId` int NOT NULL AUTO_INCREMENT,
  `deleted` varchar(1) DEFAULT 'N',
  `condominiumId` int DEFAULT '0',
  `user` varchar(45) DEFAULT NULL,
  `lastUpdate` varchar(45) DEFAULT NULL,
  `appartmentId` int DEFAULT '0',
  `accountId` int DEFAULT '0',
  `income` int DEFAULT '0',
  `payment` int DEFAULT '0',
  `projectId` int DEFAULT '0',
  `kilowattHour` varchar(10) NOT NULL,
  `date` int DEFAULT '0',
  `text` varchar(255) NOT NULL,
  `voucerFileName` varchar(45) DEFAULT NULL,
  PRIMARY KEY (`transactionId`),
  KEY `condominiumId` (`condominiumId`),
  CONSTRAINT `transactions_ibfk_1` FOREIGN KEY (`condominiumId`) REFERENCES `condominiums` (`condominiumId`)
) ENGINE=InnoDB AUTO_INCREMENT=1956 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `userbankaccounts`
--

DROP TABLE IF EXISTS `userbankaccounts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `userbankaccounts` (
  `userBankAccountId` int NOT NULL AUTO_INCREMENT,
  `deleted` varchar(1) DEFAULT NULL,
  `condominiumId` int DEFAULT NULL,
  `user` varchar(45) NOT NULL,
  `lastUpdate` varchar(40) DEFAULT NULL,
  `userId` int DEFAULT NULL,
  `accountId` int DEFAULT NULL,
  `bankAccount` varchar(11) NOT NULL,
  PRIMARY KEY (`userBankAccountId`)
) ENGINE=InnoDB AUTO_INCREMENT=67 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `userId` int NOT NULL AUTO_INCREMENT,
  `deleted` varchar(1) DEFAULT NULL,
  `resident` varchar(1) DEFAULT 'Y' COMMENT 'Y = active user\\nN = User is not activ',
  `condominiumId` int DEFAULT NULL,
  `user` varchar(50) NOT NULL,
  `lastUpdate` varchar(40) DEFAULT NULL,
  `email` varchar(45) NOT NULL,
  `appartmentId` int DEFAULT NULL,
  `firstName` varchar(45) NOT NULL,
  `lastName` varchar(45) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `securityLevel` int DEFAULT NULL,
  `password` varchar(45) NOT NULL,
  PRIMARY KEY (`userId`),
  UNIQUE KEY `email_UNIQUE` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=80 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-22 10:58:23
