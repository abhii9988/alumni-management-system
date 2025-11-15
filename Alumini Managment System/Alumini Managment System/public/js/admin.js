import { app } from '../../firebase/config.js';
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, getDocs, addDoc, deleteDoc, doc, query, orderBy } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const auth = getAuth(app);
const db = getFirestore(app);

onAuthStateChanged(auth, (user) => {
    if (user && localStorage.getItem('isAdmin') === 'true') {
        document.getElementById('adminEmail').textContent = user.email;
        loadAdminData();
    } else {
        localStorage.removeItem('isAdmin');
        window.location.href = 'admin-login.html';
    }
});

document.getElementById('adminLogoutBtn').addEventListener('click', async () => {
    localStorage.removeItem('isAdmin');
    await signOut(auth);
    window.location.href = 'admin-login.html';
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
            overview: 'Admin Overview',
            'manage-alumni': 'Manage Alumni',
            'manage-events': 'Manage Events',
            'manage-jobs': 'Manage Job Postings',
            'manage-gallery': 'Manage Gallery',
            'manage-news': 'Manage News'
        };
        document.getElementById('pageTitle').textContent = titles[section];
    });
});

window.showAddAlumniForm = () => document.getElementById('addAlumniForm').style.display = 'block';
window.hideAddAlumniForm = () => document.getElementById('addAlumniForm').style.display = 'none';
window.showAddEventForm = () => document.getElementById('addEventForm').style.display = 'block';
window.hideAddEventForm = () => document.getElementById('addEventForm').style.display = 'none';
window.showAddJobForm = () => document.getElementById('addJobForm').style.display = 'block';
window.hideAddJobForm = () => document.getElementById('addJobForm').style.display = 'none';
window.showAddNewsForm = () => document.getElementById('addNewsForm').style.display = 'block';
window.hideAddNewsForm = () => document.getElementById('addNewsForm').style.display = 'none';

async function loadAdminData() {
    loadStats();
    renderAlumni();
    renderEvents();
    renderJobs();
    renderNews();
    renderGallery();
}

async function loadStats() {
    try {
        const alumniSnap = await getDocs(collection(db, 'alumni'));
        const eventsSnap = await getDocs(collection(db, 'events'));
        const jobsSnap = await getDocs(collection(db, 'jobs'));
        const gallerySnap = await getDocs(collection(db, 'gallery'));
        
        const stats = document.querySelectorAll('.stat-card h3');
        if (stats.length >= 4) {
            stats[0].textContent = alumniSnap.size;
            stats[1].textContent = eventsSnap.size;
            stats[2].textContent = jobsSnap.size;
            stats[3].textContent = gallerySnap.size;
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

async function renderAlumni() {
    const list = document.getElementById('adminAlumniList');
    try {
        const querySnapshot = await getDocs(collection(db, 'alumni'));
        
        if (querySnapshot.empty) {
            list.innerHTML = '<p class="no-data">No alumni data available.</p>';
            return;
        }

        list.innerHTML = '';
        querySnapshot.forEach((docSnap) => {
            const alumni = docSnap.data();
            const alumniCard = document.createElement('div');
            alumniCard.className = 'alumni-card';
            alumniCard.innerHTML = `
                <h3>${alumni.name}</h3>
                <p><strong>Batch:</strong> ${alumni.batch}</p>
                <p><strong>Department:</strong> ${alumni.department}</p>
                <p><strong>Email:</strong> ${alumni.email}</p>
                <button class="btn" onclick="deleteAlumni('${docSnap.id}')" style="background: #dc3545;">Delete</button>
            `;
            list.appendChild(alumniCard);
        });
    } catch (error) {
        console.error('Error loading alumni:', error);
        list.innerHTML = '<p class="error">Error loading alumni.</p>';
    }
}

async function renderEvents() {
    const list = document.getElementById('adminEventsList');
    try {
        const q = query(collection(db, 'events'), orderBy('date', 'desc'));
        const querySnapshot = await getDocs(q);
        
        if (querySnapshot.empty) {
            list.innerHTML = '<p class="no-data">No events available.</p>';
            return;
        }

        list.innerHTML = '';
        querySnapshot.forEach((docSnap) => {
            const event = docSnap.data();
            const eventCard = document.createElement('div');
            eventCard.className = 'event-card';
            eventCard.innerHTML = `
                <h3>${event.title}</h3>
                <p><strong>Date:</strong> ${event.date}</p>
                <p><strong>Location:</strong> ${event.location}</p>
                <p>${event.description}</p>
                <button class="btn" onclick="deleteEvent('${docSnap.id}')" style="background: #dc3545;">Delete</button>
            `;
            list.appendChild(eventCard);
        });
    } catch (error) {
        console.error('Error loading events:', error);
        list.innerHTML = '<p class="error">Error loading events.</p>';
    }
}

async function renderJobs() {
    const list = document.getElementById('adminJobsList');
    try {
        const querySnapshot = await getDocs(collection(db, 'jobs'));
        
        if (querySnapshot.empty) {
            list.innerHTML = '<p class="no-data">No job postings available.</p>';
            return;
        }

        list.innerHTML = '';
        querySnapshot.forEach((docSnap) => {
            const job = docSnap.data();
            const jobCard = document.createElement('div');
            jobCard.className = 'job-card';
            jobCard.innerHTML = `
                <h3>${job.title}</h3>
                <p><strong>Company:</strong> ${job.company}</p>
                <p><strong>Location:</strong> ${job.location}</p>
                <p><strong>Type:</strong> ${job.type}</p>
                <p><strong>Salary:</strong> ${job.salary}</p>
                <button class="btn" onclick="deleteJob('${docSnap.id}')" style="background: #dc3545;">Delete</button>
            `;
            list.appendChild(jobCard);
        });
    } catch (error) {
        console.error('Error loading jobs:', error);
        list.innerHTML = '<p class="error">Error loading jobs.</p>';
    }
}

async function renderNews() {
    const list = document.getElementById('adminNewsList');
    try {
        const q = query(collection(db, 'news'), orderBy('date', 'desc'));
        const querySnapshot = await getDocs(q);
        
        if (querySnapshot.empty) {
            list.innerHTML = '<p class="no-data">No news available.</p>';
            return;
        }

        list.innerHTML = '';
        querySnapshot.forEach((docSnap) => {
            const news = docSnap.data();
            const newsCard = document.createElement('div');
            newsCard.className = 'news-card';
            newsCard.innerHTML = `
                <h3>${news.title}</h3>
                <p><small>${news.date}</small></p>
                <p>${news.content}</p>
                <button class="btn" onclick="deleteNews('${docSnap.id}')" style="background: #dc3545;">Delete</button>
            `;
            list.appendChild(newsCard);
        });
    } catch (error) {
        console.error('Error loading news:', error);
        list.innerHTML = '<p class="error">Error loading news.</p>';
    }
}

async function renderGallery() {
    const list = document.getElementById('adminGalleryList');
    try {
        const querySnapshot = await getDocs(collection(db, 'gallery'));
        
        if (querySnapshot.empty) {
            list.innerHTML = '<p class="no-data">No gallery items available.</p>';
            return;
        }

        list.innerHTML = '';
        querySnapshot.forEach((docSnap) => {
            const item = docSnap.data();
            const galleryItem = document.createElement('div');
            galleryItem.className = 'gallery-item';
            galleryItem.innerHTML = `
                <img src="${item.image}" alt="${item.title}">
                <p>${item.title}</p>
            `;
            list.appendChild(galleryItem);
        });
    } catch (error) {
        console.error('Error loading gallery:', error);
        list.innerHTML = '<p class="error">Error loading gallery.</p>';
    }
}

document.getElementById('alumniForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    try {
        await addDoc(collection(db, 'alumni'), {
            name: form[0].value,
            email: form[1].value,
            batch: form[2].value,
            department: form[3].value
        });
        form.reset();
        hideAddAlumniForm();
        alert('Alumni added successfully!');
        renderAlumni();
    } catch (error) {
        console.error('Error adding alumni:', error);
        alert('Error adding alumni. Please try again.');
    }
});

document.getElementById('eventForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    try {
        const eventImages = [
            'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400',
            'https://images.unsplash.com/photo-1511578314322-379afb476865?w=400',
            'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=400',
            'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400'
        ];
        const randomImage = eventImages[Math.floor(Math.random() * eventImages.length)];

        await addDoc(collection(db, 'events'), {
            title: form[0].value,
            date: form[1].value,
            location: form[2].value,
            description: form[3].value,
            image: randomImage
        });
        form.reset();
        hideAddEventForm();
        alert('Event added successfully!');
        renderEvents();
    } catch (error) {
        console.error('Error adding event:', error);
        alert('Error adding event. Please try again.');
    }
});

document.getElementById('jobForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    try {
        await addDoc(collection(db, 'jobs'), {
            title: form[0].value,
            company: form[1].value,
            location: form[2].value,
            type: form[3].value,
            salary: form[4].value
        });
        form.reset();
        hideAddJobForm();
        alert('Job added successfully!');
        renderJobs();
    } catch (error) {
        console.error('Error adding job:', error);
        alert('Error adding job. Please try again.');
    }
});

document.getElementById('newsForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    try {
        await addDoc(collection(db, 'news'), {
            title: form[0].value,
            date: form[1].value,
            content: form[2].value
        });
        form.reset();
        hideAddNewsForm();
        alert('News added successfully!');
        renderNews();
    } catch (error) {
        console.error('Error adding news:', error);
        alert('Error adding news. Please try again.');
    }
});

window.deleteAlumni = async (id) => {
    if (confirm('Delete this alumni?')) {
        try {
            await deleteDoc(doc(db, 'alumni', id));
            alert('Alumni deleted successfully!');
            renderAlumni();
        } catch (error) {
            console.error('Error deleting alumni:', error);
            alert('Error deleting alumni.');
        }
    }
};

window.deleteEvent = async (id) => {
    if (confirm('Delete this event?')) {
        try {
            await deleteDoc(doc(db, 'events', id));
            alert('Event deleted successfully!');
            renderEvents();
        } catch (error) {
            console.error('Error deleting event:', error);
            alert('Error deleting event.');
        }
    }
};

window.deleteJob = async (id) => {
    if (confirm('Delete this job?')) {
        try {
            await deleteDoc(doc(db, 'jobs', id));
            alert('Job deleted successfully!');
            renderJobs();
        } catch (error) {
            console.error('Error deleting job:', error);
            alert('Error deleting job.');
        }
    }
};

window.deleteNews = async (id) => {
    if (confirm('Delete this news?')) {
        try {
            await deleteDoc(doc(db, 'news', id));
            alert('News deleted successfully!');
            renderNews();
        } catch (error) {
            console.error('Error deleting news:', error);
            alert('Error deleting news.');
        }
    }
};