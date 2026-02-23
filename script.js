const newMemoBtn = document.querySelector('.new-memo-btn');
const memoList = document.querySelector('.memo-list');
const memoPreview = document.querySelectorAll('.memo-preview');
const memoDate = document.querySelectorAll('.memo-date');
const saveBtn = document.querySelector('.save-btn');
const deleteBtn = document.querySelector('.delete-btn');
const editorTitle = document.querySelector('.editor-header input');
const editorContent = document.querySelector('.editor-content textarea');
const saveData = JSON.parse(localStorage.getItem("memoAppData"));
const toast = document.getElementById('toast');
const searchBox = document.querySelector('.search-box input');
let memoAppData = [];
let currentIndex = null;
let isEdited = false;
let saveTimeout;


console.log(newMemoBtn);

if(!newMemoBtn){
  console.error('ボタンが見つかりません');
}
const init = () => {
  memoList.innerHTML = '';
  const saveData = localStorage.getItem('memoAppData');
  if(saveData){
    try{
      memoAppData = JSON.parse(saveData);
    }catch(error){
      console.error('データ読み込みエラー:',error);
      memoAppData = [];
      localStorage.removeItem('memoAppData');
    }
   
  }
 renderMemoList();
}


const createMemo = () => {

 editorTitle.value= '';
 editorContent.value = '';
 currentIndex = null;
 isEdited = true;
editorTitle.focus();
}

const showToast = (message) => {
  toast.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  },2000);

}
const save = () => {
 if(!editorTitle.value.trim() && !editorContent.value.trim()){
  alert('タイトルまたは本文を入力してください');
  return;
 }
 if(!isEdited){
  return;
 }

 if(currentIndex === null){
  const newMemo = {
    id: Date.now(),
    title: editorTitle.value || '無題',
    content: editorContent.value,
    createdAt: new Date().toLocaleString(),
    updatedAt: new Date().toLocaleString()
  };
  memoAppData.unshift(newMemo);
 }else{

 memoAppData[currentIndex].title = editorTitle.value || '無題';
 memoAppData[currentIndex].content = editorContent.value;
 memoAppData[currentIndex].updatedAt = new Date().toLocaleString();
 }
 localStorage.setItem('memoAppData', JSON.stringify(memoAppData));
 renderMemoList();
 isEdited = false;
showToast('✅保存しました');

}

const remove = () => {
  if(currentIndex === null){
    alert('メモを選択してください');
    return
  }
  if(confirm('本当に削除しますか？')){
   memoAppData.splice(currentIndex, 1);
   localStorage.setItem('memoAppData', JSON.stringify(memoAppData));
   currentIndex = null;

   editorTitle.value= '';
   editorContent.value= '';
   isEdited = false;
   renderMemoList();

   document.querySelectorAll('.memo-item').forEach((item) =>{
    item.classList.remove('active');
   });
  }
 
}

const renderMemoList = () => {
  memoList.innerHTML = '';

  memoAppData.forEach((memo,index) => {
    const memoItem = document.createElement('div');
    memoItem.classList.add('memo-item');

    const memoTitle = document.createElement('div');
    memoTitle.classList.add('memo-title');
    memoTitle.textContent = memo.title || '無題';

    const memoPreview = document.createElement('div');
    memoPreview.classList.add('memo-preview');
    memoPreview.textContent = memo.content.substring(0,30) || 'メモ内容なし';
   
    const memoDate = document.createElement('div');
    memoDate.classList.add('memo-date');
    memoDate.textContent = memo.updatedAt || memo.createdAt;

    memoItem.addEventListener('click', () => {
      selectMemo(index);
    });

    memoItem.appendChild(memoTitle);
    memoItem.appendChild(memoPreview);
    memoItem.appendChild(memoDate);

    memoList.appendChild(memoItem);
  });
}



const selectMemo = (index) => {
  currentIndex = index;
  const memo = memoAppData[index];

  editorTitle.value = memo.title;
  editorContent.value = memo.content;

  isEdited = false;

  document.querySelectorAll('.memo-item').forEach((item,i) => {
    if(i === index){
      item.classList.add('active');
    }else{
      item.classList.remove('active');
    }
  });
}

const autoSave = () => {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    if(!editorTitle.value.trim() &&!editorContent.value.trim())return;

    if(currentIndex === null){
      const newMemo = {
        id: Date.now(),
        title:editorTitle.value || '無題',
        content:editorContent.value,
        createdAt: new Date().toLocaleString(),
        updatedAt: new Date().toLocaleString()
      };
      memoAppData.unshift(newMemo);
      currentIndex = 0;
    }else{
      memoAppData[currentIndex].title = editorTitle.value || '無題';
      memoAppData[currentIndex].content = editorContent.value;
      memoAppData[currentIndex].updatedAt = new Date().toLocaleString();
    }
    localStorage.setItem('memoAppData', JSON.stringify(memoAppData));
    renderMemoList();
    showToast('💾 自動保存しました');
  },10000);
}

const searchMemos = (keyword) => {
memoList.innerHTML = '';

if(!keyword.trim()){
  renderMemoList();
  return;
}

const filteredMemos = memoAppData.filter((memo) => {
  const titleMatch = memo.title.toLowerCase().includes(keyword.toLowerCase());
  const contentMatch = memo.content.toLowerCase().includes(keyword.toLowerCase());
  return titleMatch || contentMatch;
});

if(filteredMemos.length === 0){
  memoList.innerHTML = '<div style="padding:20px; text-align:center; color:#999;">検索結果がありません</div>';
  return;
}

filteredMemos.forEach((memo) => {
  const index = memoAppData.indexOf(memo);
  const memoItem = document.createElement('div');
  memoItem.classList.add('memo-item');

  const memoTitle = document.createElement('div');
  memoTitle.classList.add('memo-title');
  memoTitle.textContent = memo.title || '無題';

  const memoPreview = document.createElement('div');
  memoPreview.classList.add('memo-preview');
  memoPreview.textContent = memo.content.substring(0,30) || 'メモ内容なし';

  const memoDate = document.createElement('div');
  memoDate.classList.add('memo-date');
  memoDate.textContent = memo.updatedAt || memo.createdAt;

  memoItem.addEventListener('click', () => {
    selectMemo(index);
  });

  memoItem.appendChild(memoTitle);
  memoItem.appendChild(memoPreview);
  memoItem.appendChild(memoDate);
  memoList.appendChild(memoItem);
});
}

window.onload = () => {
  init();
  saveBtn.addEventListener('click', save);
 deleteBtn.addEventListener('click', remove);
 newMemoBtn.addEventListener('click', createMemo);
 
 editorTitle.addEventListener('input', () => {
   isEdited = true;
   autoSave();
 });
 editorContent.addEventListener('input', () => {
   isEdited = true;
   autoSave();
 });

 searchBox.addEventListener('input', (e) => {
searchMemos(e.target.value);
 });
 
}
 


