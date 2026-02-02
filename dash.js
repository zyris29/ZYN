function getInitials(name) {
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
let trainees = [];

const list = document.getElementById('list');
const search = document.getElementById('search');
const filter = document.getElementById('filter');
document.body.classList.toggle('sidebar-open');

let trainingChart, leaderChart, genderChart;
function render() {
  let html = '';

  const filtered = trainees
    .filter(t => t.name.toLowerCase().includes(search.value.toLowerCase()))
    .filter(t => filter.value === 'all' || t.role === filter.value);

  if (filtered.length === 0) {
    html = '<p style="text-align:center;color:#999;padding:20px;">No trainees found.</p>';
  } else {
    filtered.forEach(t => {
      html += `
        <div class="trainee">
          <div class="trainee-info">
            <div class="avatar">${getInitials(t.name)}</div>
            <div class="details">
              <strong>${t.name}</strong>
              <span class="badge">${t.role}</span>
              ${t.traineeId ? `<div class="meta">ID: ${t.traineeId}</div>` : ''}
              ${t.under ? `<div class="meta">Under: ${t.under}</div>` : ''}
              ${t.phone ? `<div class="meta">📞 ${t.phone}</div>` : ''}
              <div class="progress">
                <div style="width:${t.progress || 0}%"></div>
              </div>
            </div>
          </div>
          <div class="trainee-actions">
            <button class="edit-btn" onclick="openEditModal(${t.id})">Edit</button>
            <button class="delete-btn" onclick="deleteTrainee(${t.id})">Delete</button>
          </div>
        </div>
      `;
    });
  }

  list.innerHTML = html;
  updateStats();
}

function submitAddTrainee(event) {
  event.preventDefault();

  const name = document.getElementById('traineeName').value.trim();
  const traineeId = document.getElementById('traineeID').value.trim();
  const role = document.getElementById('traineeRole').value;
  const gender = document.getElementById('traineeGender').value;
  const under = document.getElementById('traineeUnder').value.trim();
  const phone = document.getElementById('traineePhone').value.trim();

  if (!name || !traineeId || !role || !gender) {
    alert('Please fill in all required fields');
    return;
  }

  addTraineeToList(name, role, traineeId, under, phone, gender);
  closeAddModal();
}

function addTraineeToList(name, role, traineeId, under, phone, gender) {
 //to prevent duplication of traineeId hehe.
  const duplicate = trainees.find(t => t.traineeId === traineeId);
  if (duplicate) {
    alert(`Trainee ID "${traineeId}" already exists for ${duplicate.name}.`);
    return;
  }

  trainees.push({
    id: Date.now(),
    name,
    role,
    traineeId,
    under,
    phone,
    gender,
    progress: 0
  });

  render();
}


function deleteTrainee(id) {
  if (confirm('Delete this trainee?')) {
    trainees = trainees.filter(t => t.id !== id);
    render();
  }
}


function updateStats() {
  document.getElementById('totalTrainees').textContent = trainees.length;
  const leaders = trainees.filter(t => t.role === 'Leader').length;
  document.getElementById('totalLeaders').textContent = leaders;
  const avgProgress = trainees.length > 0
    ? Math.round(trainees.reduce((sum, t) => sum + (t.progress || 0), 0) / trainees.length)
    : 0;
  document.getElementById('completed').textContent = avgProgress + '%';


    const completed = trainees.filter(t => t.progress === 100).length;
    const inProgress = trainees.filter(t => t.progress > 0 && t.progress < 100).length;
    const notStarted = trainees.filter(t => !t.progress || t.progress === 0).length;
    trainingChart.data.datasets[0].data = [completed, inProgress, notStarted];
    trainingChart.update();


    const members = trainees.length - leaders;
    leaderChart.data.datasets[0].data = [leaders, members];
    leaderChart.update();


    const male = trainees.filter(t => t.gender === 'Male').length;
    const female = trainees.filter(t => t.gender === 'Female').length;
    genderChart.data.datasets[0].data = [male, female];
    genderChart.update();
  }


function openEditModal(id) {
  const trainee = trainees.find(t => t.id === id);
  if (!trainee) return;

  document.getElementById('editName').value = trainee.name;
  document.getElementById('editRole').value = trainee.role;
  document.getElementById('editGender').value = trainee.gender;

  const modal = document.getElementById('editModal');
  modal.dataset.traineeId = id;
  modal.style.display = 'block';
}

function saveEditTrainee(event) {
  event.preventDefault();

  const modal = document.getElementById('editModal');
  const id = Number(modal.dataset.traineeId);

  const trainee = trainees.find(t => t.id === id);
  if (!trainee) return;

  trainee.name = document.getElementById('editName').value.trim();
  trainee.role = document.getElementById('editRole').value;
  trainee.gender = document.getElementById('editGender').value;

  render();          
  closeEditModal(); 
}


function openAddModal() { document.getElementById('addModal').style.display = 'block'; }
function closeAddModal() { document.getElementById('addModal').style.display = 'none'; document.getElementById('addForm').reset(); }
function closeEditModal() { document.getElementById('editModal').style.display = 'none'; document.getElementById('editForm').reset(); }

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('hidden');
}

document.addEventListener('DOMContentLoaded', () => {

  document.getElementById('add').addEventListener('click', openAddModal);
  document.getElementById('addForm').addEventListener('submit', submitAddTrainee);
  document.getElementById('editForm').addEventListener('submit', saveEditTrainee);

  search.addEventListener('input', render);
  filter.addEventListener('change', render);

});


function donutOptions() {
  return {
    options: {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '50%'
}
,     
    radius: 50,     
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          boxWidth: 10,
          padding: 6,
          font: { size: 11 }
        }
      }
    }
  };
}

function initCharts() {
  trainingChart = new Chart(
    document.getElementById('trainingChart'),
    {
      type: 'doughnut',
      data: {
        labels: ['Completed', 'In Progress','Not Started'],
        datasets: [{
          data: [0, 0, 0],
          backgroundColor: ['#1f77d0','#f2c94c','#999999']

        }]
      

      },
      options: donutOptions()
    }
  );

  leaderChart = new Chart(
    document.getElementById('leaderChart'),
    {
      type: 'doughnut',
      data: {
        labels: ['Leaders', 'Members'],
        datasets: [{
          data: [0, 0],
          backgroundColor: ['#2196F3', '#9C27B0']
        }]
      },
      options: donutOptions()
    }
  );

  genderChart = new Chart(
    document.getElementById('genderChart'),
    {
      type: 'doughnut',
      data: {
        labels: ['Male', 'Female'],
        datasets: [{
          data: [0, 0],
          backgroundColor: ['#1f77d0', '#f2c94c']
        }]
      },
      options: donutOptions()
    }
  );
}


initCharts();
render();
