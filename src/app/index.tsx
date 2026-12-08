import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { addExpenses, deleteExpenses, getFilteredExpenses, getFilteredTotal, updateExpenses } from '../db/database';


const CATEGORIES = ['Food', 'Transport', 'Bills', 'Other'];
const FILTER_OPTIONS = ['All', ...CATEGORIES];

export default function ExpenseTrackerScreen(){
  const db = useSQLiteContext();

  

  //List & summary state
  const [expenses,setExpenses] =useState<{
    id:number;
    title: string;
    amount: number;
    category: string;
    date: string;
    
}[]>([]);
const [total, setTotal] = useState(0);

//From state
const [editingId, setEditingId] = useState< number | null> (null);
const[title, setTitle] = useState('');
const[amount, setAmount] = useState('');
const [category, setCategory] = useState('Food');

//Filter & Search state
const [selectedFilter, setSelectedFilter] = useState('All');
const [searchQuery, setSearchQuery] = useState('');

//Load filtered data from SQLite
const loadData = useCallback(async()=> {
  const data = await getFilteredExpenses(db, selectedFilter, searchQuery);
  const sum = await getFilteredTotal(db, selectedFilter, searchQuery);
  setExpenses(data);
  setTotal(sum);
},[db, selectedFilter, searchQuery]);
//Reload whenever filter or search changes
useEffect(()=>{
  loadData();
},[loadData]);

//Reset from back to "Add" mode
const resetForm=()=> {
  setEditingId(null);
  setTitle('');
  setAmount('');
  setCategory('');
};

//Handle Add or Update
const handleSave= async()=>{
  //Validation 1: title must not be empty
  if (title.trim() == ''){
    Alert.alert('Invalid Input', 'Please enter an expense title.');
    return;
  }

  //Validation 2: amount must not be empty
  if (amount.trim() === ''){
    Alert.alert('Invalid Input', 'Please enter an amount.');
    return;
  }

  //Validation 3: amount must be a number
  const parsedAmount = parseFloat(amount);
  if(!title.trim()||isNaN(parsedAmount) || parsedAmount<=0){
    Alert.alert('Invalid Input', 'Please enter a valid title and amount.');
    return;
  }

 

  //All checks passed , now save to SQLite
  if(editingId !== null){
    await updateExpenses(db, editingId, title.trim(),parsedAmount, category );
  }else{
    await addExpenses(db, title.trim(), parsedAmount, category);
  }
  resetForm();
  await loadData();
};

//Populate from when tapping a card to edit
const handleStartEdit = (item:{
  id: number;
  title: string;
  amount: number;
  category: string;
})=>{
  setEditingId(item.id);
  setTitle(item.title);
  setAmount(item.amount.toString());
  setCategory(item.category);
};

//Handle Delete
const handleDelete = async(id:number)=>{
  await deleteExpenses(db, id);
  if(editingId===id){
    resetForm();
  }
  await loadData();
};

return(
  <View style = {styles.container}>
    {/*Total Summary Card */}
    <View style = {styles.summaryCard}>
      <Text style = {styles.summaryLabel}>
        {selectedFilter === 'All'? 'Total Spent': `${selectedFilter} Total`}
      </Text>
      <Text style = {styles.summaryAmount}>Rs.{total.toFixed(2)}</Text>
    </View>

    {/* Add/Edit From*/}
    <View style = {styles.form}>
      <Text style = {styles.formTitle}>
        {editingId!== null? 'Edit Expenses': 'New Expense'}
      </Text>
      <TextInput
       style={styles.input}
       placeholder="Expense title(Lunch)"
       value={title}
       onChangeText={setTitle}
       />

       <TextInput
        style = {styles.input}
        placeholder= "Amount(450)"
        keyboardType="numeric"
        value={amount}
        onChangeText = {setAmount}
        />

        {/*From Category Selector*/}
        <View style = {styles.categoryRow}>
          {CATEGORIES.map((cat)=>(
            <TouchableOpacity
             key={cat}
             style={[styles.chip, category===cat&&styles.chipActive]}
             onPress={()=>setCategory(cat)}
             >
              <Text
               style ={[
                styles.chipText,
                category===cat&&styles.chipTextActive,
               ]}
               >
                {cat}
               </Text>
             </TouchableOpacity>
          ))}
        </View>

        <View style= {styles.formButtonRow}>
          <TouchableOpacity
            style={[
              styles.addButton,
              editingId !== null&& styles.updateButton,
            ]}
            onPress={handleSave}
            >

              <Text style = {styles.addButtonText}>
                {editingId !== null? 'Update Expense':'+Add Expense'}
              </Text>
            </TouchableOpacity>

            {editingId !== null && (
              <TouchableOpacity 
               style = {styles.cancelButton}
               onPress = {resetForm}
               >
                <Text style = {styles.cancelButtonText}>
                  Cancel
                </Text>
               </TouchableOpacity>
            )}
        </View>
    </View>

    {/*Search Bar*/}
    <TextInput
     style = {styles.searchInput}
     placeholder = "Search expenses by title..."
     value= {searchQuery}
     onChangeText={setSearchQuery}
     />

     {/*Category Filter Bar*/}
     <View style = {styles.filterContainer}>
      <ScrollView horizontal showsHorizontalScrollIndicator = {false}>
        {FILTER_OPTIONS.map((filter)=>(
          <TouchableOpacity
           key={filter}
           style={[styles.filterChip,selectedFilter === filter && styles.filterChipActive,]}
           onPress ={()=>setSelectedFilter(filter)}
           >

            <Text
             style ={[styles.filterChipText, selectedFilter === filter && styles.filterChipTextActive,
             ]}
             >
              {filter}
             </Text>
           </TouchableOpacity>
        ))}
      </ScrollView>
     </View>

     {/* Expense List*/}
     <FlatList
      data = {expenses}
      keyExtractor = {(item)=> item.id.toString()}
      ListEmptyComponent = {
        <Text style = {styles.emptyText}>No matching expenses found.</Text>
      }

      renderItem ={({item})=>(
        <TouchableOpacity
         style ={[
          styles.card,
          editingId === item.id && styles.cardEditing,
         ]}
         onPress= {()=> handleStartEdit(item)}
         activeOpacity={0.7}
         >

          <View>
            <Text style = {styles.cardTitle}>{item.title}</Text>
            <Text style = {styles.cardMeta}>
              {item.category} . {item.date}
            </Text>
          </View>

          <View style = {styles.cardRight}>
            <Text style = {styles.cardAmount}>
              Rs. {item.amount.toFixed(2)}
            </Text>
            <TouchableOpacity onPress ={()=> handleDelete(item.id)}>
              <Text style = {styles.deleteText}>Delete</Text>
            </TouchableOpacity>
          </View>
         </TouchableOpacity>
      )}
      />
  </View>
);
}

const styles = StyleSheet.create({
  container: { 
    flex: 1,
    backgroundColor: '#F3F5F9',
    padding: 12
  },

  summaryCard: {
    backgroundColor: '#1E293B',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
  },

  summaryLabel: {
    color: '#94A3B8',
    fontSize: 20,
  },

  summaryAmount: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 4
  },

  form: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12
  },

  formTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8
  },

  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12,
    marginBottom: 8,
    backgroundColor: '#FFFFFF'
  },

  categoryRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },

  chip: {
    backgroundColor: '#E5E7EB',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginRight: 8,
  },

  chipActive: {
    backgroundColor: '#2563EB',
  },

  chipText: {
    fontSize: 11,
    color: '#374151',
  },

  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '600'
  },

  formButtonRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  addButton:{
    flex: 1,
    backgroundColor: '#2563EB',
    borderRadius: 6,
    paddingVertical: 11,
    alignItems: 'center',
  },

  updateButton: {
    backgroundColor: '#059669',
  },

  addButtonText: {
    color:'#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12
  },

  cancelButton: {
    backgroundColor: '#E5E&EB',
    borderRadius:6,
    paddingVertical: 11,
    paddingHorizontal: 18,
    marginLeft: 8,
  },

cancelButtonText: {
  color: '#374151',
  fontWeight: '600',
  fontSize: 12
},

searchInput: {
  backgroundColor: '#FFFFFF',
  borderWidth: 1,
  borderColor: '#E5E7EB',
  borderRadius: 6,
  paddingHorizontal: 10,
  paddingVertical: 8,
  fontSize: 12,
  marginBottom:10,
},

filterContainer: {marginBottom: 10},

filterChip: {
  backgroundColor: '#E5E7EB',
  borderRadius: 14,
  paddingHorizontal: 14,
  paddingVertical: 6,
  marginRight: 8
},

filterChipActive:{
  backgroundColor:'#111827',
},

filterChipText: {
  fontSize: 11, 
  color: '#374151',
},

filterChipTextActive: {
  color: '#FFFFFF',
  fontWeight: '600'
},

emptyText: {
  textAlign: 'center',
  color: '#6B7280',
  fontSize: 11, 
  marginTop: 24
},

card: {
  backgroundColor: '#FFFFFF',
  borderRadius: 8,
  padding: 12,
  marginBottom: 8,
  flexDirection: 'row',
  justifyContent: 'space-between',
  borderWidth: 1,
  borderColor: 'transparent'
},

cardEditing: {
  borderColor: '#34D399',
  backgroundColor: '#ECFDF5',
},

cardTitle: {
  fontSize: 12, 
  fontWeight: 'bold',
  color: '#111827',
},

cardMeta: {
  fontSize: 9,
  color: '#6B7280',
  marginTop: 3,
},

cardRight: {
  alignItems: 'flex-end',
},

cardAmount: {
  fontSize: 12, 
  fontWeight: 'bold',
  color: '#111827'
},

deleteText: {
  color: '#EF4444',
  fontSize: 10,
  marginTop: 4
},
});

