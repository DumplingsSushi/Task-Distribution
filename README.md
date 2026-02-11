# How to Set Up and Run the Task-Distribution MERN Project

### Step 1: Create Project Folder

1. Open File Explorer (Windows) or Finder (Mac).
2. Create a folder, e.g., `Task-Distribution`.

---

### Step 2: Open Folder in VS Code

1. Right-click the folder → **Open with Code**
   OR
   Open VS Code → File → Open Folder → select your folder.

---

### Step 3: Open Terminal in VS Code

1. Press `` Ctrl + shift + ` `` (backtick) to open a terminal.
2. Navigate to your folder (if not already there):

```bash
cd path/to/Task-Distribution
```


### Step 4: Initialize Git Repository

```bash
git init
```

---

### Step 5: Clone the Remote Repository

```bash
git clone https://github.com/DumplingsSushi/Task-Distribution.git .
```

> The `.` at the end tells Git to clone into the current folder.

---

### Step 6: Setup Backend

1. Navigate to backend folder:

```bash ( Open Backend and frontend in different terminals)
cd Backend
```

2. Install dependencies:

```bash
npm install
```

3. Create `.env` file in Backend folder:

   * Right-click `Backend` → New File → `.env`
   * Add variables:
   Paste This : 
                JWT_SECRET=remembertocompletethetasks
                JWT_EXPIRES_IN=1d
```
JWT_SECRET=<your secret key>
```

4. Start backend server:

```bash
npm start
```

### Step 7: Setup Frontend

1. Navigate to frontend folder:

```bash ( Open another terminal  Ctrl + Shift + ~ ) Last symbol is usually below esc key 
cd Frontend
```

2. Install dependencies:

```bash
npm install
```
3. Start frontend server:

```bash 
npm run dev 
```

* App will open on `http://localhost:5137` and connect to backend.

--Click on the link with Ctrl to open application  

Note: If the backend connection goes wrong and it says failed to connect then you'll have to create a 
cluster in MongoDB Atlas. 

MongoDB Atlas ---> Google Login ---> NEW Project (top right) ---> Create Cluster ---> Connect (Select Drivers) ---> Copy mongodb link ---> click connect 
---> allow to add your IP address ---> Click on Browse Collections to see values 




