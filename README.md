# PCF Practice Controls

A collection of custom **PowerApps Component Framework (PCF)** controls developed for Microsoft PowerApps and Dynamics 365.

This repository serves as a workspace for practicing and building custom UI controls using TypeScript, Node.js, and the Power Platform CLI.

---

## 🛠️ Included PCF Controls

| Control / Directory | Description | Key Features |
| :--- | :--- | :--- |
| **[PCF Mobile validator](./PCF%20Mobile%20validator/)** | A validator for phone numbers. | Validates input text format as a valid mobile number structure. |
| **[Syed_RichTextEditor-master](./Syed_RichTextEditor-master/)** | A robust custom Rich Text Editor. | Bypasses out-of-the-box RTE limits; supports Excel copy-paste, spell checks, image copy/paste, signatures, and custom tables. |
| **[Tic Tac Toe](./Tic%20Tac%20Toe/)** | Tic Tac Toe Board. | An interactive game board built inside a PCF control. |
| **[Tic Tac Toe Demo](./Tic%20Tac%20Toe%20Demo/)** | Tic Tac Toe Board Demo. | Alternative implementation / demo version of the Tic Tac Toe game control. |
| **[World Count](./World%20Count/)** | Word & Character Counter. | Counts the character and word length of a text property (e.g., bound to a multiline text field). |

---

## 🚀 Getting Started

### Prerequisites
To build and run these controls locally, ensure you have the following installed:
1. **[Node.js](https://nodejs.org/)** (LTS version recommended)
2. **[.NET Build Tools / MSBuild](https://visualstudio.microsoft.com/downloads/)** (via Visual Studio Build Tools or Visual Studio)
3. **[Power Platform CLI (pac)](https://learn.microsoft.com/en-us/power-platform/developer/cli/introduction)**

### Local Development Workflow

To run and debug any of the controls locally:

1. **Navigate to the control directory:**
   ```bash
   cd "Tic Tac Toe"  # (or any other control folder)
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the PCF local test harness:**
   ```bash
   npm start
   ```
   This will build the control and open a local test environment in your default web browser (typically at `http://localhost:8181`).

4. **Build the control for production:**
   ```bash
   npm run build
   ```

---

## 📦 Packaging & Solution Deployment

Each control folder contains a `.pcfproj` file. To package a control into a PowerPlatform solution zip file:

1. Create a solution project folder or navigate to the solution folder (e.g., inside `Syed_RichTextEditor-master/Solutions` or `World Count/solution`).
2. Add a reference to the component project using the CLI:
   ```bash
   pac solution add-reference --path ..\
   ```
3. Build the solution project using MSBuild:
   ```bash
   msbuild /t:build /p:configuration=Release
   ```
   *The generated zip file can be imported directly into your PowerPlatform environment.*
