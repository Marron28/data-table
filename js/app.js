const API_URL = 'https://jsonplaceholder.typicode.com/users/';

let users = [];
let filteredUsers = [];
let searchQuery = '';
let userToDeleteId = null;

const loadingState = document.getElementById('loadingState');
const errorState = document.getElementById('errorState');
const searchWrapper = document.getElementById('searchWrapper');
const tableWrapper = document.getElementById('tableWrapper');
const usersTableBody = document.getElementById('usersTableBody');
const userCount = document.getElementById('userCount');
const alertContainer = document.getElementById('alertContainer');

const editModal = new bootstrap.Modal(document.getElementById('editModal'));
const deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));

const editForm = document.getElementById('editForm');
const searchInput = document.getElementById('searchInput');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

async function fetchUsers() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error('Failed to fetch users');
        }

        users = await response.json();
        applySearch();
        showTable();
    } catch (error) {
        showError();
        console.error('Error fetching users:', error);
    }
}

function formatAddress(address) {
    return [
        address.street,
        address.suite,
        address.city,
        address.zipcode,
    ].join(', ');
}

function getSearchableText(user) {
    return [
        user.id,
        user.name,
        user.username,
        user.email,
        user.phone,
        user.website,
        user.address?.street,
        user.address?.suite,
        user.address?.city,
        user.address?.zipcode,
        user.address?.geo?.lat,
        user.address?.geo?.lng,
        user.company?.name,
        user.company?.catchPhrase,
        user.company?.bs,
    ].join(' ').toLowerCase();
}

function applySearch() {
    const query = searchQuery.trim().toLowerCase();

    if (!query) {
        filteredUsers = [...users];
    } else {
        filteredUsers = users.filter((user) => getSearchableText(user).includes(query));
    }

    renderTable();
}

function renderTable() {
    const columnCount = 13;
    usersTableBody.innerHTML = '';

    if (filteredUsers.length === 0) {
        usersTableBody.innerHTML = `
            <tr>
                <td colspan="${columnCount}" class="text-center text-muted py-4">
                    ${searchQuery ? 'No users match your search.' : 'No users found.'}
                </td>
            </tr>
        `;
        userCount.textContent = searchQuery
            ? `0 of ${users.length} users`
            : '0 users';
        return;
    }

    filteredUsers.forEach((user) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.id}</td>
            <td>${escapeHtml(user.name)}</td>
            <td>${escapeHtml(user.username)}</td>
            <td>${escapeHtml(user.email)}</td>
            <td class="text-wrap-cell">${escapeHtml(formatAddress(user.address))}</td>
            <td>${escapeHtml(user.address.geo.lat)}</td>
            <td>${escapeHtml(user.address.geo.lng)}</td>
            <td>${escapeHtml(user.phone)}</td>
            <td>${escapeHtml(user.website)}</td>
            <td class="text-wrap-cell">${escapeHtml(user.company.name)}</td>
            <td class="text-wrap-cell">${escapeHtml(user.company.catchPhrase)}</td>
            <td class="text-wrap-cell">${escapeHtml(user.company.bs)}</td>
            <td class="text-center">
                <button type="button" class="btn btn-sm btn-primary btn-action me-1" data-action="edit" data-id="${user.id}">
                    EDIT
                </button>
                <button type="button" class="btn btn-sm btn-danger btn-action" data-action="delete" data-id="${user.id}">
                    DELETE
                </button>
            </td>
        `;
        usersTableBody.appendChild(row);
    });

    userCount.textContent = searchQuery
        ? `${filteredUsers.length} of ${users.length} users`
        : `${users.length} user${users.length === 1 ? '' : 's'}`;
}

function handleSearchInput() {
    searchQuery = searchInput.value;
    applySearch();
}

function handleTableClick(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const userId = Number(button.dataset.id);
    const action = button.dataset.action;

    if (action === 'edit') {
        handleEdit(userId);
    } else if (action === 'delete') {
        handleDelete(userId);
    }
}

function handleEdit(userId) {
    const user = users.find((item) => item.id === userId);
    if (!user) return;

    document.getElementById('editUserId').value = user.id;
    document.getElementById('editName').value = user.name;
    document.getElementById('editUsername').value = user.username;
    document.getElementById('editEmail').value = user.email;
    document.getElementById('editPhone').value = user.phone;
    document.getElementById('editWebsite').value = user.website;
    document.getElementById('editStreet').value = user.address.street;
    document.getElementById('editSuite').value = user.address.suite;
    document.getElementById('editCity').value = user.address.city;
    document.getElementById('editZipcode').value = user.address.zipcode;
    document.getElementById('editLat').value = user.address.geo.lat;
    document.getElementById('editLng').value = user.address.geo.lng;
    document.getElementById('editCompanyName').value = user.company.name;
    document.getElementById('editCatchPhrase').value = user.company.catchPhrase;
    document.getElementById('editBs').value = user.company.bs;

    editModal.show();
}

function handleDelete(userId) {
    const user = users.find((item) => item.id === userId);
    if (!user) return;

    userToDeleteId = userId;
    document.getElementById('deleteUserName').textContent = user.name;
    deleteModal.show();
}

function handleEditSubmit(event) {
    event.preventDefault();

    const userId = Number(document.getElementById('editUserId').value);
    const userIndex = users.findIndex((item) => item.id === userId);

    if (userIndex === -1) return;

    users[userIndex] = {
        ...users[userIndex],
        name: document.getElementById('editName').value.trim(),
        username: document.getElementById('editUsername').value.trim(),
        email: document.getElementById('editEmail').value.trim(),
        phone: document.getElementById('editPhone').value.trim(),
        website: document.getElementById('editWebsite').value.trim(),
        address: {
            ...users[userIndex].address,
            street: document.getElementById('editStreet').value.trim(),
            suite: document.getElementById('editSuite').value.trim(),
            city: document.getElementById('editCity').value.trim(),
            zipcode: document.getElementById('editZipcode').value.trim(),
            geo: {
                ...users[userIndex].address.geo,
                lat: document.getElementById('editLat').value.trim(),
                lng: document.getElementById('editLng').value.trim(),
            },
        },
        company: {
            ...users[userIndex].company,
            name: document.getElementById('editCompanyName').value.trim(),
            catchPhrase: document.getElementById('editCatchPhrase').value.trim(),
            bs: document.getElementById('editBs').value.trim(),
        },
    };

    applySearch();
    editModal.hide();
    showAlert('User updated successfully.', 'success');
}

function handleConfirmDelete() {
    if (userToDeleteId === null) return;

    users = users.filter((user) => user.id !== userToDeleteId);
    userToDeleteId = null;

    applySearch();
    deleteModal.hide();
    showAlert('User deleted successfully.', 'success');
}

function showTable() {
    loadingState.classList.add('d-none');
    errorState.classList.add('d-none');
    searchWrapper.classList.remove('d-none');
    tableWrapper.classList.remove('d-none');
}

function showError() {
    loadingState.classList.add('d-none');
    tableWrapper.classList.add('d-none');
    errorState.classList.remove('d-none');
}

function showAlert(message, type) {
    alertContainer.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${escapeHtml(message)}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `;

    setTimeout(() => {
        alertContainer.innerHTML = '';
    }, 3000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

usersTableBody.addEventListener('click', handleTableClick);
editForm.addEventListener('submit', handleEditSubmit);
searchInput.addEventListener('input', handleSearchInput);
confirmDeleteBtn.addEventListener('click', handleConfirmDelete);

fetchUsers();
