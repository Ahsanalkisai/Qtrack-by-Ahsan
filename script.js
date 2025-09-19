// ------------------- Firebase Setup -------------------
const firebaseConfig = {
  apiKey: "AIzaSyBSQwf5hMAew2QqKxLokDr09ti9ukzS7rE",
  authDomain: "qurantracker-ahsan.firebaseapp.com",
  projectId: "qurantracker-ahsan",
  storageBucket: "qurantracker-ahsan.appspot.com",
  messagingSenderId: "968235758669",
  appId: "1:968235758669:web:6ba4bb724471d427d61804",
  measurementId: "G-1LLCDJYNL8"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = firebase.auth();
const db = firebase.firestore();

// ------------------- Quran Modules -------------------
const modules = {
  "Module 1": {
    "Spot 1": [
      "إِلَيْهِ يَرْجِعُ عِلْمُ السَّاعَةِ",
      "وَمَا تُخْرِجُ مِن ثَمَرَاتِ",
      "وَمَا يَتَفَطَّنُ فِي كُلِّ مَا فِي الْأَرْضِ"
    ],
    "Spot 2": [
      "وَيُعْلِمُكُمْ مَا لَمْ تَكُونُوا تَعْلَمُونَ",
      "وَهُوَ الْعَلِيمُ الْحَكِيمُ",
      "فَاذْكُرُوا اللَّهَ يَذْكُرْكُمْ"
    ]
  },
  "Module 2": {
    "Spot 1": [
      "وَاشْكُرُوا لَهُ وَلَا تَكْفُرُوا",
      "وَاذْكُرُوا نِعْمَتَهُ إِذْ أَنْعَمَ عَلَيْكُمْ",
      "وَإِذْ أَنْتُمْ بِالأَرْضِ هُمُودُ",
      "وَإِذْ أَنْتُمْ تُقِيمُونَ الْمُصْطَفَى"
    ],
    "Spot 2": [
      "أَفَلا يَتَدَبَّرُونَ الْقُرْآنَ",
      "وَلَوْ كَانَ مِنْ عِنْدِ غَيْرِ اللَّهِ",
      "لَوَجَدُوا فِيهِ اخْتِلَافًا كَثِيرًا"
    ]
  }
};

// ------------------- Motivational Messages -------------------
const messages = [
  "🎉 Ma Shaa Allah! Keep up your Quran memorization!",
  "🌟 Excellent! Continue to memorize with focus.",
  "📖 Great job! Your effort is rewarded.",
  "💪 Keep going! Consistency is the key.",
  "🙏 Allah loves those who persist in His words."
];

// ------------------- DOM Elements -------------------
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const authDiv = document.getElementById('authDiv');
const appDiv = document.getElementById('app');
const welcomeMsg = document.getElementById('welcomeMsg');
const moduleSelect = document.getElementById('module');
const spotSelect = document.getElementById('spot');
const quranLinesDiv = document.getElementById('quran-lines');
const motivationDiv = document.getElementById('motivation');

// ------------------- Authentication -------------------
loginBtn.addEventListener('click', () => {
  const provider = new firebase.auth.GoogleAuthProvider();
  auth.signInWithPopup(provider);
});

logoutBtn.addEventListener('click', () => {
  auth.signOut();
});

auth.onAuthStateChanged(user => {
  if (user) {
    authDiv.style.display = 'none';
    appDiv.style.display = 'block';
    welcomeMsg.textContent = `Welcome, ${user.displayName}`;
    loadModules();
  } else {
    authDiv.style.display = 'block';
    appDiv.style.display = 'none';
  }
});

// ------------------- Load Modules -------------------
function loadModules() {
  moduleSelect.innerHTML = '<option value="">--Select Module--</option>';
  Object.keys(modules).forEach(mod => {
    const option = document.createElement('option');
    option.value = mod;
    option.textContent = mod;
    moduleSelect.appendChild(option);
  });
}

// ------------------- When Module Selected -------------------
moduleSelect.addEventListener('change', () => {
  const selectedModule = moduleSelect.value;
  spotSelect.innerHTML = '<option value="">--Select Spot--</option>';
  quranLinesDiv.innerHTML = '';
  motivationDiv.textContent = '';

  if (selectedModule && modules[selectedModule]) {
    Object.keys(modules[selectedModule]).forEach(spot => {
      const option = document.createElement('option');
      option.value = spot;
      option.textContent = spot;
      spotSelect.appendChild(option);
    });
    spotSelect.disabled = false;
  } else {
    spotSelect.disabled = true;
  }
});

// ------------------- When Spot Selected -------------------
spotSelect.addEventListener('change', async () => {
  const selectedModule = moduleSelect.value;
  const selectedSpot = spotSelect.value;
  quranLinesDiv.innerHTML = '';
  motivationDiv.textContent = '';

  if (selectedModule && selectedSpot && auth.currentUser) {
    const userId = auth.currentUser.uid;
    const docRef = db.collection('progress').doc(userId);
    const docSnap = await docRef.get();
    const key = `${selectedModule}_${selectedSpot}`;
    const savedProgress = docSnap.exists && docSnap.data()[key] ? docSnap.data()[key] : [];

    // Display Ayahs
    modules[selectedModule][selectedSpot].forEach((ayah, index) => {
      const lineDiv = document.createElement('div');
      lineDiv.className = 'quran-line';
      lineDiv.innerHTML = `<span>${ayah}</span><input type="checkbox" data-index="${index}">`;
      quranLinesDiv.appendChild(lineDiv);
    });

    // Load progress
    document.querySelectorAll('.quran-line input[type="checkbox"]').forEach((cb, i) => {
      if (savedProgress[i]) {
        cb.checked = true;
        cb.parentElement.classList.add('recited');
      }
    });

    // Checkbox functionality
    document.querySelectorAll('.quran-line input[type="checkbox"]').forEach((checkbox, i) => {
      checkbox.addEventListener('change', async () => {
        const lineDiv = checkbox.parentElement;
        if (checkbox.checked) {
          lineDiv.classList.add('recited');
          const msg = messages[Math.floor(Math.random() * messages.length)];
          motivationDiv.textContent = msg;
        } else {
          lineDiv.classList.remove('recited');
          motivationDiv.textContent = '';
        }

        // Save progress to Firestore
        const progress = [];
        document.querySelectorAll('.quran-line input[type="checkbox"]').forEach((cb, idx) => {
          progress[idx] = cb.checked;
        });
        await docRef.set({ [key]: progress }, { merge: true });
      });
    });
  }
});
