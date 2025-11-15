import { app } from '../../firebase/config.js';
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const auth = getAuth(app);
const db = getFirestore(app);

onAuthStateChanged(auth, (user) => {
    if (user) {
        document.getElementById('userEmail').textContent = user.email;
        loadAllData();
    } else {
        window.location.href = 'login.html';
    }
});

document.getElementById('logoutBtn').addEventListener('click', async () => {
    await signOut(auth);
    window.location.href = 'login.html';
});

document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        item.classList.add('active');
        
        const section = item.dataset.section;
        document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
        document.getElementById(section).classList.add('active');
        
        const titles = {
            home: 'Dashboard',
            directory: 'Alumni Directory',
            events: 'Events',
            jobs: 'Job Portal',
            gallery: 'Gallery',
            news: 'News'
        };
        document.getElementById('pageTitle').textContent = titles[section];
    });
});

async function loadAllData() {
    loadAlumni();
    loadEvents();
    loadJobs();
    loadGallery();
    loadNews();
    loadStats();
}

async function loadStats() {
    try {
        const alumniSnap = await getDocs(collection(db, 'alumni'));
        const eventsSnap = await getDocs(collection(db, 'events'));
        const jobsSnap = await getDocs(collection(db, 'jobs'));
        
        const stats = document.querySelectorAll('.stat-card h3');
        if (stats.length >= 3) {
            stats[0].textContent = alumniSnap.size;
            stats[1].textContent = eventsSnap.size;
            stats[2].textContent = jobsSnap.size;
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

async function loadAlumni() {
    const alumniList = document.getElementById('alumniList');
    try {
        const querySnapshot = await getDocs(collection(db, 'alumni'));
        
        if (querySnapshot.empty) {
            alumniList.innerHTML = '<p class="no-data">No alumni data available.</p>';
            return;
        }

        alumniList.innerHTML = '';
        querySnapshot.forEach((doc) => {
            const alumni = doc.data();
            const alumniCard = document.createElement('div');
            alumniCard.className = 'alumni-card';
            alumniCard.innerHTML = `
                <h3>${alumni.name}</h3>
                <p><strong>Batch:</strong> ${alumni.batch}</p>
                <p><strong>Department:</strong> ${alumni.department}</p>
                <p><strong>Email:</strong> ${alumni.email}</p>
                <button class="btn" onclick="alert('Connect with ${alumni.name}')">Connect</button>
            `;
            alumniList.appendChild(alumniCard);
        });

        document.getElementById('searchAlumni').addEventListener('input', (e) => {
            const search = e.target.value.toLowerCase();
            document.querySelectorAll('.alumni-card').forEach(card => {
                const text = card.textContent.toLowerCase();
                card.style.display = text.includes(search) ? 'block' : 'none';
            });
        });
    } catch (error) {
        console.error('Error loading alumni:', error);
        alumniList.innerHTML = '<p class="error">Error loading alumni data.</p>';
    }
}

async function loadEvents() {
    const eventsList = document.getElementById('eventsList');
    try {
        const q = query(collection(db, 'events'), orderBy('date', 'desc'));
        const querySnapshot = await getDocs(q);
        
        if (querySnapshot.empty) {
            eventsList.innerHTML = '<p class="no-data">No events available.</p>';
            return;
        }

        eventsList.innerHTML = '';
        querySnapshot.forEach((doc) => {
            const event = doc.data();
            const eventCard = document.createElement('div');
            eventCard.className = 'event-card';
            eventCard.innerHTML = `
                <h3>${event.title}</h3>
                <p><strong>📅 Date:</strong> ${event.date}</p>
                <p><strong>📍 Location:</strong> ${event.location}</p>
                <p>${event.description}</p>
                <button class="btn" onclick="alert('Registered for ${event.title}')">Register</button>
            `;
            eventsList.appendChild(eventCard);
        });
    } catch (error) {
        console.error('Error loading events:', error);
        eventsList.innerHTML = '<p class="error">Error loading events.</p>';
    }
}

async function loadJobs() {
    const jobsList = document.getElementById('jobsList');
    try {
        const querySnapshot = await getDocs(collection(db, 'jobs'));
        
        if (querySnapshot.empty) {
            jobsList.innerHTML = '<p class="no-data">No job openings available.</p>';
            return;
        }

        jobsList.innerHTML = '';
        querySnapshot.forEach((doc) => {
            const job = doc.data();
            const jobCard = document.createElement('div');
            jobCard.className = 'job-card';
            jobCard.innerHTML = `
                <h3>${job.title}</h3>
                <p><strong>Company:</strong> ${job.company}</p>
                <p><strong>Location:</strong> ${job.location}</p>
                <p><strong>Type:</strong> ${job.type}</p>
                <p><strong>Salary:</strong> ${job.salary}</p>
                <button class="btn" onclick="alert('Applied for ${job.title}')">Apply Now</button>
            `;
            jobsList.appendChild(jobCard);
        });

        document.getElementById('searchJobs').addEventListener('input', (e) => {
            const search = e.target.value.toLowerCase();
            document.querySelectorAll('.job-card').forEach(card => {
                const text = card.textContent.toLowerCase();
                card.style.display = text.includes(search) ? 'block' : 'none';
            });
        });
    } catch (error) {
        console.error('Error loading jobs:', error);
        jobsList.innerHTML = '<p class="error">Error loading jobs.</p>';
    }
}

async function loadGallery() {
    const galleryList = document.getElementById('galleryList');
    try {
        const querySnapshot = await getDocs(collection(db, 'gallery'));
        
        if (querySnapshot.empty) {
            galleryList.innerHTML = '<p class="no-data">No gallery items available.</p>';
            return;
        }

        galleryList.innerHTML = '';
        querySnapshot.forEach((doc) => {
            const item = doc.data();
            const galleryItem = document.createElement('div');
            galleryItem.className = 'gallery-item';
            galleryItem.innerHTML = `
                <img src="${item.image}" alt="${item.title}">
                <p>${item.title}</p>
            `;
            galleryList.appendChild(galleryItem);
        });
    } catch (error) {
        console.error('Error loading gallery:', error);
        galleryList.innerHTML = '<p class="error">Error loading gallery.</p>';
    }
}

async function loadNews() {
    const newsList = document.getElementById('newsList');
    try {
        const q = query(collection(db, 'news'), orderBy('date', 'desc'));
        const querySnapshot = await getDocs(q);
        
        if (querySnapshot.empty) {
            newsList.innerHTML = '<p class="no-data">No news available.</p>';
            return;
        }

        newsList.innerHTML = '';
        querySnapshot.forEach((doc) => {
            const news = doc.data();
            const newsCard = document.createElement('div');
            newsCard.className = 'news-card';
            newsCard.innerHTML = `
                <h3>${news.title}</h3>
                <p><small>${news.date}</small></p>
                <p>${news.content}</p>
            `;
            newsList.appendChild(newsCard);
        });
    } catch (error) {
        console.error('Error loading news:', error);
        newsList.innerHTML = '<p class="error">Error loading news.</p>';
    }
}