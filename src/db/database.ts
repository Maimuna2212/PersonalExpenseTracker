import { SQLiteDatabase } from 'expo-sqlite';
//1. Initialize database and create the student table 
export async function initDatabase(db:SQLiteDatabase){
    await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS expenses(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        amount REAL NOT NULL,
        category TEXT NOT NULL,
        date TEXT NOT NULL
        );
        `);
}

//CREATE : Insert a new expense
export async function addExpenses(db:SQLiteDatabase, title:string, amount:number,category:string){
    const date = new Date().toISOString().split('T')[0];
    const result = await db.runAsync(
        'INSERT INTO expenses (title, amount,category,date) VALUES(?,?,?,?)',
        [title, amount,category,date]
    );
    return result.lastInsertRowId;
}

//3.READ: Fetch all expense details(newest first)
export async function getFilteredExpenses(db:SQLiteDatabase,category:string, search: string) {
  if (category === 'All') {
    return await db.getAllAsync<any>(
      'SELECT * FROM expenses WHERE title LIKE ? ORDER BY id DESC',
      ['%' + search + '%']
    );
  } else {
    return await db.getAllAsync<any>(
      'SELECT * FROM expenses WHERE category = ? AND title LIKE ? ORDER BY id DESC',
      [category, '%' + search + '%']
    );
  }
}


//4. SUM : Get filtered total
export async function getFilteredTotal(db:SQLiteDatabase, category:string, search: string) {
    let result:any;

    if (category === 'All'){
        result = await db.getFirstAsync(
            'SELECT SUM (amount) AS total FROM expenses WHERE title LIKE ?',
            ['%' + search + '%']
        );
    }else{
        result = await db.getFirstAsync(
            'SELECT SUM(amount) AS total FROM expenses WHERE category = ? AND title LIKE ?',
            [category, '%' + search + '%']
        );
    }

    if (result === null || result.total === null) {
        return 0;
    }
    return result.total;
}


//4. UPDATE: Edit an existing expense by ID
export async function updateExpenses(db:SQLiteDatabase, id:number, title:string, amount:number,category:string){
    await db.runAsync(
        'UPDATE expenses SET title =?, amount=?, category=? WHERE id = ?',
         [title, amount,category, id]
    );
}

//5. DELETE: Remove an expense by ID
export async function deleteExpenses(db:SQLiteDatabase,id:number) {
    await db.runAsync(
        'DELETE FROM expenses WHERE id = ?',
        [id]
    );
}

