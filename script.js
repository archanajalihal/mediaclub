document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const photoGallery = document.getElementById('photoGallery');
    const uploadBtn = document.getElementById('uploadBtn');
    const uploadModal = document.getElementById('uploadModal');
    const previewModal = document.getElementById('previewModal');
    const closeUpload = document.getElementById('closeUpload');
    const closePreview = document.getElementById('closePreview');
    const uploadForm = document.getElementById('uploadForm');
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const dateFilter = document.getElementById('dateFilter');
    const previewImg = document.getElementById('previewImg');
    const previewEvent = document.getElementById('previewEvent');
    const previewMeta = document.getElementById('previewMeta');
    const downloadBtn = document.getElementById('downloadBtn');
    const deleteBtn = document.getElementById('deleteBtn');

    // State
    let photos = [];
    let currentPreviewId = null;

    // Initial Data
    const defaultPhotos = [
        {
            id: 1,
            url: 'uploads/tech_fest.png',
            eventName: 'Tech Fest 2024',
            category: 'Technical',
            date: '2024-03-15',
            photographer: 'Alex Rivera'
        },
        {
            id: 2,
            url: 'uploads/sports_meet.png',
            eventName: 'Annual Sports Meet',
            category: 'Sports',
            date: '2024-04-10',
            photographer: 'Sarah Chen'
        },
        {
            id: 3,
            url: 'uploads/cultural_night.png',
            eventName: 'Cultural Night Gala',
            category: 'Cultural',
            date: '2024-05-20',
            photographer: 'Jordan Smith'
        }
    ];

    // Load photos from localStorage or use defaults
    function init() {
        const savedPhotos = localStorage.getItem('mediaclub_photos');
        if (savedPhotos) {
            photos = JSON.parse(savedPhotos);
        } else {
            photos = [...defaultPhotos];
            saveToStorage();
        }
        renderGallery();
    }

    function saveToStorage() {
        localStorage.setItem('mediaclub_photos', JSON.stringify(photos));
    }

    // Render Gallery
    function renderGallery() {
        const searchTerm = searchInput.value.toLowerCase();
        const selectedCategory = categoryFilter.value;
        const selectedDate = dateFilter.value;

        const filteredPhotos = photos.filter(photo => {
            const matchesSearch = photo.eventName.toLowerCase().includes(searchTerm);
            const matchesCategory = selectedCategory === 'all' || photo.category === selectedCategory;
            const matchesDate = !selectedDate || photo.date === selectedDate;
            return matchesSearch && matchesCategory && matchesDate;
        });

        photoGallery.innerHTML = '';
        
        if (filteredPhotos.length === 0) {
            photoGallery.innerHTML = '<div class="no-results">No photos found matching your criteria.</div>';
            return;
        }

        filteredPhotos.forEach(photo => {
            const card = document.createElement('div');
            card.className = 'photo-card glass-card';
            card.innerHTML = `
                <img src="${photo.url}" alt="${photo.eventName}" class="photo-card-img" onerror="this.src='https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=1000'">
                <div class="photo-card-info">
                    <span class="category-badge">${photo.category}</span>
                    <h3 class="photo-card-title">${photo.eventName}</h3>
                    <div class="photo-card-meta">
                        <span>📅 ${photo.date}</span>
                        <span>📷 ${photo.photographer}</span>
                    </div>
                </div>
            `;
            card.addEventListener('click', () => openPreview(photo));
            photoGallery.appendChild(card);
        });
    }

    // Modal Controls
    uploadBtn.onclick = () => uploadModal.style.display = 'block';
    closeUpload.onclick = () => uploadModal.style.display = 'none';
    closePreview.onclick = () => previewModal.style.display = 'none';

    window.onclick = (event) => {
        if (event.target == uploadModal) uploadModal.style.display = 'none';
        if (event.target == previewModal) previewModal.style.display = 'none';
    };

    // Upload Handling
    uploadForm.onsubmit = (e) => {
        e.preventDefault();
        
        const fileInput = document.getElementById('photoFile');
        const file = fileInput.files[0];
        
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const newPhoto = {
                id: Date.now(),
                url: event.target.result, // base64 string
                eventName: document.getElementById('eventName').value,
                category: document.getElementById('category').value,
                date: document.getElementById('eventDate').value,
                photographer: document.getElementById('photographer').value
            };

            photos.unshift(newPhoto);
            saveToStorage();
            renderGallery();
            uploadForm.reset();
            uploadModal.style.display = 'none';
        };
        reader.readAsDataURL(file);
    };

    // Preview Handling
    function openPreview(photo) {
        currentPreviewId = photo.id;
        previewImg.src = photo.url;
        previewEvent.textContent = photo.eventName;
        previewMeta.textContent = `${photo.category} | ${photo.date} | Captured by ${photo.photographer}`;
        downloadBtn.href = photo.url;
        downloadBtn.setAttribute('download', `MediaClub_${photo.eventName.replace(/\s+/g, '_')}.png`);
        previewModal.style.display = 'block';
    }

    // Delete Handling
    deleteBtn.onclick = () => {
        if (confirm('Are you sure you want to delete this photo from the gallery?')) {
            photos = photos.filter(p => p.id !== currentPreviewId);
            saveToStorage();
            renderGallery();
            previewModal.style.display = 'none';
        }
    };

    // Search and Filter Listeners
    searchInput.oninput = renderGallery;
    categoryFilter.onchange = renderGallery;
    dateFilter.onchange = renderGallery;

    // Initialize
    init();
});
