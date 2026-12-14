/**
 * RoomBook - Modern Front-End Web Application
 * Connects directly to Spring Boot REST API (/api/rooms, /api/employees, /api/bookings)
 */

(function () {
  'use strict';

  // --- API Configuration ---
  const API_BASE = window.location.origin.includes('http') ? '' : 'http://localhost:8081';
  let isBackendConnected = false;
  let useFallbackMode = false;

  // --- In-Memory State ---
  let rooms = [];
  let employees = [];
  let bookings = [];

  let currentTab = 'dashboard';
  let currentBookingFilter = 'ALL';
  let selectedScheduleDate = getTodayDateString();

  // --- Sample Seed Data (For fallback/quick seed) ---
  const initialSampleRooms = [
    { id: 1, name: "Executive Boardroom Alpha", capacity: 14, projector: true, whiteboard: true },
    { id: 2, name: "Innovators Hub B", capacity: 8, projector: true, whiteboard: false },
    { id: 3, name: "Focus Pod 1", capacity: 2, projector: false, whiteboard: true },
    { id: 4, name: "Creative Studio C", capacity: 10, projector: true, whiteboard: true },
    { id: 5, name: "Strategy Lab", capacity: 6, projector: false, whiteboard: true }
  ];

  const initialSampleEmployees = [
    { id: 1, name: "Alex Morgan", email: "alex.m@company.com" },
    { id: 2, name: "Sarah Jenkins", email: "sarah.j@company.com" },
    { id: 3, name: "David Chen", email: "david.c@company.com" },
    { id: 4, name: "Elena Rostova", email: "elena.r@company.com" }
  ];

  // --- Initialization ---
  document.addEventListener('DOMContentLoaded', () => {
    initApp();
  });

  async function initApp() {
    setupEventListeners();
    setDefaultDatePickers();
    await checkBackendConnection();
    await refreshAllData();
  }

  function setDefaultDatePickers() {
    const today = getTodayDateString();
    const scheduleDateInput = document.getElementById('scheduleDatePicker');
    const bookingDateInput = document.getElementById('bookingDateInput');

    if (scheduleDateInput) scheduleDateInput.value = today;
    if (bookingDateInput) bookingDateInput.value = today;

    // Set default times (09:00 - 10:00)
    const startTimeInput = document.getElementById('bookingStartTimeInput');
    const endTimeInput = document.getElementById('bookingEndTimeInput');
    if (startTimeInput) startTimeInput.value = '09:00';
    if (endTimeInput) endTimeInput.value = '10:00';
  }

  // --- API Connection Monitor ---
  async function checkBackendConnection() {
    const statusPill = document.getElementById('serverStatusPill');
    const statusDot = statusPill.querySelector('.status-dot');
    const statusText = document.getElementById('serverStatusText');

    try {
      const res = await fetch(`${API_BASE}/api/rooms`, { method: 'GET', headers: { 'Accept': 'application/json' } });
      if (res.ok) {
        isBackendConnected = true;
        useFallbackMode = false;
        statusDot.className = 'status-dot online';
        statusText.textContent = 'API Connected (8081)';
        updateDiagnosticsBox(true, 'Connected to Spring Boot REST Server');
      } else {
        throw new Error(`Server returned ${res.status}`);
      }
    } catch (err) {
      console.warn('Backend API unreachable, using fallback state mode:', err);
      isBackendConnected = false;
      useFallbackMode = true;
      statusDot.className = 'status-dot demo';
      statusText.textContent = 'Demo Mode (Offline)';
      updateDiagnosticsBox(false, 'Backend Offline - Operating in Client Demo Mode');
    }
  }

  function updateDiagnosticsBox(connected, detailMsg) {
    const statusTitle = document.getElementById('diagStatusTitle');
    const statusDetail = document.getElementById('diagStatusDetail');
    const indicator = document.querySelector('.diag-indicator');

    if (statusTitle) statusTitle.textContent = connected ? 'Spring Boot Active' : 'Offline / Standalone';
    if (statusDetail) statusDetail.textContent = detailMsg;
    if (indicator) indicator.className = connected ? 'diag-indicator green' : 'diag-indicator amber';
  }

  // --- Data Fetching & Sync ---
  async function refreshAllData() {
    if (useFallbackMode) {
      if (rooms.length === 0) rooms = [...initialSampleRooms];
      if (employees.length === 0) employees = [...initialSampleEmployees];
      renderUI();
      return;
    }

    try {
      const [roomsRes, empRes, bookRes] = await Promise.all([
        fetch(`${API_BASE}/api/rooms`),
        fetch(`${API_BASE}/api/employees`),
        fetch(`${API_BASE}/api/bookings`)
      ]);

      if (roomsRes.ok) rooms = await roomsRes.json();
      if (empRes.ok) employees = await empRes.json();
      if (bookRes.ok) bookings = await bookRes.json();

      renderUI();
    } catch (err) {
      showToast('Error syncing data from server', 'error');
      console.error('Fetch error:', err);
    }
  }

  // --- Render Master UI ---
  function renderUI() {
    updateMetrics();
    renderDashboardRooms();
    renderDashboardBookings();
    renderRoomsTab();
    renderEmployeesTab();
    renderScheduleTimeline();
    renderAllBookingsTable();
    populateSelectDropdowns();
  }

  // --- Metrics ---
  function updateMetrics() {
    const totalCapacity = rooms.reduce((acc, r) => acc + (r.capacity || 0), 0);
    const todayStr = getTodayDateString();
    const todayBookings = bookings.filter(b => b.bookingDate === todayStr && b.status === 'CONFIRMED');
    const checkedInCount = bookings.filter(b => b.checkedIn && b.status === 'CONFIRMED').length;

    document.getElementById('statTotalRooms').textContent = rooms.length;
    document.getElementById('statTotalCapacity').textContent = `${totalCapacity} seats across ${rooms.length} rooms`;
    document.getElementById('statTotalBookings').textContent = bookings.length;
    document.getElementById('statConfirmedToday').textContent = `${todayBookings.length} confirmed today`;
    document.getElementById('statCheckedInCount').textContent = checkedInCount;
    document.getElementById('statTotalEmployees').textContent = employees.length;
  }

  // --- Dashboard Rooms Render ---
  function renderDashboardRooms() {
    const container = document.getElementById('dashboardRoomsGrid');
    if (!container) return;

    if (rooms.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <p>No rooms configured yet. Click "Add New Room" to get started!</p>
        </div>`;
      return;
    }

    const todayStr = getTodayDateString();
    const nowTimeStr = getCurrentTimeString();

    container.innerHTML = rooms.map(room => {
      // Determine real-time room status
      const roomTodayBookings = bookings.filter(b => 
        b.room && b.room.id === room.id && 
        b.bookingDate === todayStr && 
        b.status === 'CONFIRMED'
      );

      const activeBooking = roomTodayBookings.find(b => 
        b.startTime <= nowTimeStr && b.endTime >= nowTimeStr
      );

      const nextBooking = roomTodayBookings.find(b => b.startTime > nowTimeStr);

      let statusBadge = '<span class="room-status-badge badge-available">AVAILABLE NOW</span>';
      if (activeBooking) {
        statusBadge = '<span class="room-status-badge badge-occupied">OCCUPIED</span>';
      } else if (nextBooking) {
        statusBadge = `<span class="room-status-badge badge-reserved">NEXT @ ${formatTimeShort(nextBooking.startTime)}</span>`;
      }

      return `
        <div class="room-card">
          <div>
            <div class="room-header">
              <h3 class="room-name">${escapeHtml(room.name)}</h3>
              ${statusBadge}
            </div>

            <div class="room-specs">
              <span class="spec-chip">👥 Capacity: ${room.capacity} seats</span>
              <span class="spec-chip">${room.projector ? '📽️ Projector' : '🚫 No Projector'}</span>
              <span class="spec-chip">${room.whiteboard ? '🖊️ Whiteboard' : '🚫 No Whiteboard'}</span>
            </div>
          </div>

          <div class="room-footer">
            <span class="text-secondary" style="font-size: 0.8rem;">Room ID: #${room.id}</span>
            <button class="btn btn-primary btn-sm quick-book-room-btn" data-room-id="${room.id}">
              Book Room
            </button>
          </div>
        </div>
      `;
    }).join('');

    // Attach book buttons
    container.querySelectorAll('.quick-book-room-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const roomId = e.currentTarget.getAttribute('data-room-id');
        openBookingModalWithRoom(roomId);
      });
    });
  }

  // --- Dashboard Bookings Render ---
  function renderDashboardBookings() {
    const tbody = document.getElementById('dashboardBookingsBody');
    if (!tbody) return;

    let filtered = bookings;
    if (currentBookingFilter !== 'ALL') {
      filtered = bookings.filter(b => b.status === currentBookingFilter);
    }

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="empty-state">
            No booking records match the filter (${currentBookingFilter}).
          </td>
        </tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(b => {
      const roomName = b.room ? b.room.name : `Room #${b.roomId || '?'}`;
      const empName = b.employee ? b.employee.name : `Employee #${b.employeeId || '?'}`;
      const statusClass = (b.status || 'CONFIRMED').toLowerCase();
      const isCheckedIn = b.checkedIn;

      const canCheckIn = (b.status === 'CONFIRMED' && !isCheckedIn);
      const canCancel = (b.status === 'CONFIRMED');

      return `
        <tr>
          <td><strong>#${b.id}</strong></td>
          <td><strong style="color:#fff;">${escapeHtml(roomName)}</strong></td>
          <td>${escapeHtml(empName)}</td>
          <td>${b.bookingDate} <span style="color:var(--text-muted);">(${formatTimeShort(b.startTime)} - ${formatTimeShort(b.endTime)})</span></td>
          <td><span class="status-tag ${statusClass}">${b.status}</span></td>
          <td>
            ${isCheckedIn 
              ? '<span class="checkin-pill yes">Checked In</span>' 
              : '<span class="checkin-pill no">Pending</span>'}
          </td>
          <td class="text-right">
            <div style="display:flex; justify-content:flex-end; gap:0.4rem;">
              ${canCheckIn ? `
                <button class="btn btn-emerald btn-sm action-checkin-btn" data-id="${b.id}">
                  Check In
                </button>
              ` : ''}
              ${canCancel ? `
                <button class="btn btn-danger btn-sm action-cancel-btn" data-id="${b.id}">
                  Cancel
                </button>
              ` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    attachBookingRowActions(tbody);
  }

  // --- Rooms Tab Render ---
  function renderRoomsTab() {
    const container = document.getElementById('roomsTabGrid');
    if (!container) return;

    const searchTerm = (document.getElementById('roomSearchInput')?.value || '').toLowerCase();
    const projRequired = document.getElementById('filterProjector')?.checked;
    const wbRequired = document.getElementById('filterWhiteboard')?.checked;
    const minCap = parseInt(document.getElementById('filterMinCapacity')?.value || '0', 10);

    let filtered = rooms.filter(r => {
      if (searchTerm && !r.name.toLowerCase().includes(searchTerm)) return false;
      if (projRequired && !r.projector) return false;
      if (wbRequired && !r.whiteboard) return false;
      if (minCap > 0 && (r.capacity || 0) < minCap) return false;
      return true;
    });

    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><p>No rooms found matching filters.</p></div>`;
      return;
    }

    container.innerHTML = filtered.map(room => `
      <div class="room-card">
        <div>
          <div class="room-header">
            <h3 class="room-name">${escapeHtml(room.name)}</h3>
            <span class="spec-chip">ID: #${room.id}</span>
          </div>

          <div class="room-specs">
            <span class="spec-chip">👥 Capacity: ${room.capacity} seats</span>
            <span class="spec-chip">${room.projector ? '📽️ 4K Display' : 'No Display'}</span>
            <span class="spec-chip">${room.whiteboard ? '🖊️ Whiteboard' : 'No Whiteboard'}</span>
          </div>
        </div>

        <div class="room-footer">
          <div style="display:flex; gap:0.5rem;">
            <button class="icon-btn edit-room-btn" data-id="${room.id}" title="Edit Room">
              ✏️
            </button>
            <button class="icon-btn danger delete-room-btn" data-id="${room.id}" title="Delete Room">
              🗑️
            </button>
          </div>
          <button class="btn btn-primary btn-sm quick-book-room-btn" data-room-id="${room.id}">
            Book
          </button>
        </div>
      </div>
    `).join('');

    // Attach actions
    container.querySelectorAll('.edit-room-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        const id = parseInt(e.currentTarget.getAttribute('data-id'), 10);
        openEditRoomModal(id);
      });
    });

    container.querySelectorAll('.delete-room-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        const id = parseInt(e.currentTarget.getAttribute('data-id'), 10);
        deleteRoom(id);
      });
    });

    container.querySelectorAll('.quick-book-room-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        const roomId = e.currentTarget.getAttribute('data-room-id');
        openBookingModalWithRoom(roomId);
      });
    });
  }

  // --- Employees Tab Render ---
  function renderEmployeesTab() {
    const container = document.getElementById('employeesGrid');
    if (!container) return;

    const searchTerm = (document.getElementById('employeeSearchInput')?.value || '').toLowerCase();
    let filtered = employees.filter(e => 
      !searchTerm || e.name.toLowerCase().includes(searchTerm) || e.email.toLowerCase().includes(searchTerm)
    );

    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><p>No employees registered.</p></div>`;
      return;
    }

    container.innerHTML = filtered.map(emp => {
      const initials = emp.name ? emp.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'EM';
      return `
        <div class="employee-card">
          <div style="display:flex; align-items:center;">
            <div class="employee-avatar">${initials}</div>
            <div class="employee-details">
              <div class="employee-name">${escapeHtml(emp.name)}</div>
              <div class="employee-email">${escapeHtml(emp.email)}</div>
            </div>
          </div>
          <div style="display:flex; gap:0.4rem;">
            <button class="icon-btn edit-emp-btn" data-id="${emp.id}" title="Edit Employee">✏️</button>
            <button class="icon-btn danger delete-emp-btn" data-id="${emp.id}" title="Delete Employee">🗑️</button>
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.edit-emp-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        const id = parseInt(e.currentTarget.getAttribute('data-id'), 10);
        openEditEmployeeModal(id);
      });
    });

    container.querySelectorAll('.delete-emp-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        const id = parseInt(e.currentTarget.getAttribute('data-id'), 10);
        deleteEmployee(id);
      });
    });
  }

  // --- Interactive Timeline Schedule ---
  function renderScheduleTimeline() {
    const wrapper = document.getElementById('timelineWrapper');
    const title = document.getElementById('timelineTitle');
    const dateInput = document.getElementById('scheduleDatePicker');
    const roomFilter = document.getElementById('scheduleRoomFilter');

    if (!wrapper) return;

    const selectedDate = dateInput ? dateInput.value : getTodayDateString();
    const selectedRoomId = roomFilter ? roomFilter.value : 'ALL';

    if (title) title.textContent = `Schedule Timeline (${selectedDate})`;

    const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
    let displayRooms = rooms;
    if (selectedRoomId !== 'ALL') {
      displayRooms = rooms.filter(r => r.id === parseInt(selectedRoomId, 10));
    }

    if (displayRooms.length === 0) {
      wrapper.innerHTML = `<div class="empty-state"><p>No rooms selected or available.</p></div>`;
      return;
    }

    // Build timeline grid HTML
    let html = `<div class="timeline-grid">`;
    
    // Header row with time slots
    html += `<div class="timeline-row timeline-header-row">`;
    html += `<div class="timeline-room-label">Room / Time</div>`;
    hours.forEach(h => {
      const timeStr = `${h.toString().padStart(2, '0')}:00`;
      html += `<div class="timeline-cell">${timeStr}</div>`;
    });
    html += `</div>`;

    // Room rows
    displayRooms.forEach(room => {
      html += `<div class="timeline-row">`;
      html += `<div class="timeline-room-label">${escapeHtml(room.name)}</div>`;

      // Get bookings for this room & date
      const roomBookings = bookings.filter(b => 
        b.room && b.room.id === room.id && 
        b.bookingDate === selectedDate
      );

      hours.forEach(h => {
        const slotStart = `${h.toString().padStart(2, '0')}:00:00`;
        const slotEnd = `${(h+1).toString().padStart(2, '0')}:00:00`;

        // Check if a booking falls in this hour slot
        const matchingBooking = roomBookings.find(b => {
          const bStart = b.startTime.length === 5 ? b.startTime + ':00' : b.startTime;
          const bEnd = b.endTime.length === 5 ? b.endTime + ':00' : b.endTime;
          return (bStart < slotEnd && bEnd > slotStart);
        });

        if (matchingBooking) {
          let bg = '#6366f1'; // Confirmed
          if (matchingBooking.checkedIn) bg = '#10b981';
          if (matchingBooking.status === 'CANCELLED') bg = '#f43f5e';
          if (matchingBooking.status === 'RELEASED') bg = '#6b7280';

          const empName = matchingBooking.employee ? matchingBooking.employee.name : 'Reserved';
          html += `
            <div class="timeline-slot">
              <div class="timeline-booking-block" style="background:${bg}; left:2px; right:2px;" title="${escapeHtml(empName)} (${formatTimeShort(matchingBooking.startTime)}-${formatTimeShort(matchingBooking.endTime)})">
                <span>${escapeHtml(empName)}</span>
              </div>
            </div>`;
        } else {
          html += `<div class="timeline-slot"></div>`;
        }
      });

      html += `</div>`;
    });

    html += `</div>`;
    wrapper.innerHTML = html;
  }

  // --- Render All Bookings Master Table ---
  function renderAllBookingsTable() {
    const tbody = document.getElementById('allBookingsTableBody');
    if (!tbody) return;

    if (bookings.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" class="empty-state">No bookings found in database.</td></tr>`;
      return;
    }

    tbody.innerHTML = bookings.map(b => {
      const roomName = b.room ? b.room.name : `Room #${b.roomId}`;
      const empName = b.employee ? b.employee.name : `Employee #${b.employeeId}`;
      const statusClass = (b.status || 'CONFIRMED').toLowerCase();

      return `
        <tr>
          <td><strong>#${b.id}</strong></td>
          <td>${escapeHtml(roomName)}</td>
          <td>${escapeHtml(empName)}</td>
          <td>${b.bookingDate}</td>
          <td>${formatTimeShort(b.startTime)} - ${formatTimeShort(b.endTime)}</td>
          <td><span class="status-tag ${statusClass}">${b.status}</span></td>
          <td>${b.checkedIn ? '✅ Yes' : '❌ No'}</td>
          <td class="text-right">
            ${b.status === 'CONFIRMED' ? `
              <button class="btn btn-danger btn-sm action-cancel-btn" data-id="${b.id}">Cancel</button>
            ` : '-'}
          </td>
        </tr>
      `;
    }).join('');

    attachBookingRowActions(tbody);
  }

  function attachBookingRowActions(tbody) {
    tbody.querySelectorAll('.action-checkin-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        const id = parseInt(e.currentTarget.getAttribute('data-id'), 10);
        performCheckIn(id);
      });
    });

    tbody.querySelectorAll('.action-cancel-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        const id = parseInt(e.currentTarget.getAttribute('data-id'), 10);
        performCancelBooking(id);
      });
    });
  }

  // --- Populate Dropdowns ---
  function populateSelectDropdowns() {
    const roomSelect = document.getElementById('bookingRoomSelect');
    const empSelect = document.getElementById('bookingEmployeeSelect');
    const scheduleFilter = document.getElementById('scheduleRoomFilter');

    if (roomSelect) {
      roomSelect.innerHTML = `<option value="">-- Select Room --</option>` +
        rooms.map(r => `<option value="${r.id}">${escapeHtml(r.name)} (Cap: ${r.capacity})</option>`).join('');
    }

    if (empSelect) {
      empSelect.innerHTML = `<option value="">-- Select Employee --</option>` +
        employees.map(e => `<option value="${e.id}">${escapeHtml(e.name)} (${escapeHtml(e.email)})</option>`).join('');
    }

    if (scheduleFilter) {
      const cur = scheduleFilter.value;
      scheduleFilter.innerHTML = `<option value="ALL">All Rooms</option>` +
        rooms.map(r => `<option value="${r.id}">${escapeHtml(r.name)}</option>`).join('');
      scheduleFilter.value = cur || 'ALL';
    }
  }

  // --- Form & Modal Handlers ---
  function setupEventListeners() {
    // Nav Tabs
    document.querySelectorAll('.nav-tab').forEach(tab => {
      tab.addEventListener('click', (e) => {
        const targetTab = e.currentTarget.getAttribute('data-tab');
        switchTab(targetTab);
      });
    });

    // Modal Close buttons
    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const modalId = e.currentTarget.getAttribute('data-close');
        closeModal(modalId);
      });
    });

    // Quick Book Header Button
    document.getElementById('quickBookBtn')?.addEventListener('click', () => {
      openModal('bookingModal');
    });

    document.getElementById('openNewBookingModalBtn')?.addEventListener('click', () => {
      openModal('bookingModal');
    });

    // Add Room & Add Employee
    document.getElementById('addRoomBtn')?.addEventListener('click', () => {
      document.getElementById('roomForm').reset();
      document.getElementById('roomIdInput').value = '';
      document.getElementById('roomModalTitle').textContent = 'Add New Room';
      openModal('roomModal');
    });

    document.getElementById('addEmployeeBtn')?.addEventListener('click', () => {
      document.getElementById('employeeForm').reset();
      document.getElementById('employeeIdInput').value = '';
      document.getElementById('employeeModalTitle').textContent = 'Add New Employee';
      openModal('employeeModal');
    });

    // Form Submissions
    document.getElementById('roomForm')?.addEventListener('submit', handleRoomSubmit);
    document.getElementById('employeeForm')?.addEventListener('submit', handleEmployeeSubmit);
    document.getElementById('bookingForm')?.addEventListener('submit', handleBookingSubmit);

    // Live Room Filters
    document.getElementById('roomSearchInput')?.addEventListener('input', renderRoomsTab);
    document.getElementById('filterProjector')?.addEventListener('change', renderRoomsTab);
    document.getElementById('filterWhiteboard')?.addEventListener('change', renderRoomsTab);
    document.getElementById('filterMinCapacity')?.addEventListener('input', renderRoomsTab);

    // Employee Filter
    document.getElementById('employeeSearchInput')?.addEventListener('input', renderEmployeesTab);

    // Dashboard Filter Chips
    document.querySelectorAll('.filter-chip').forEach(chip => {
      chip.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        e.currentTarget.classList.add('active');
        currentBookingFilter = e.currentTarget.getAttribute('data-filter');
        renderDashboardBookings();
      });
    });

    // Schedule Controls
    document.getElementById('scheduleDatePicker')?.addEventListener('change', () => {
      renderScheduleTimeline();
    });

    document.getElementById('scheduleRoomFilter')?.addEventListener('change', () => {
      renderScheduleTimeline();
    });

    document.getElementById('btnDateToday')?.addEventListener('click', () => {
      const el = document.getElementById('scheduleDatePicker');
      if (el) el.value = getTodayDateString();
      renderScheduleTimeline();
    });

    document.getElementById('btnDateTomorrow')?.addEventListener('click', () => {
      const el = document.getElementById('scheduleDatePicker');
      if (el) el.value = getTomorrowDateString();
      renderScheduleTimeline();
    });

    // Preset Time Slot Chips
    document.querySelectorAll('.preset-times .btn-chip').forEach(chip => {
      chip.addEventListener('click', e => {
        const start = e.currentTarget.getAttribute('data-start');
        const end = e.currentTarget.getAttribute('data-end');
        document.getElementById('bookingStartTimeInput').value = start;
        document.getElementById('bookingEndTimeInput').value = end;
        triggerConflictCheck();
      });
    });

    // Real-time conflict checker on booking modal inputs
    ['bookingRoomSelect', 'bookingDateInput', 'bookingStartTimeInput', 'bookingEndTimeInput'].forEach(id => {
      document.getElementById(id)?.addEventListener('change', triggerConflictCheck);
    });

    // System Refresh / Seed Buttons
    document.getElementById('refreshRoomsBtn')?.addEventListener('click', async () => {
      await refreshAllData();
      showToast('Data refreshed', 'info');
    });

    document.getElementById('seedSampleDataBtn')?.addEventListener('click', seedSampleData);
    document.getElementById('btnTestApi')?.addEventListener('click', async () => {
      await checkBackendConnection();
      showToast(isBackendConnected ? 'Backend API operational!' : 'Backend API unavailable - using demo mode', isBackendConnected ? 'success' : 'warning');
    });

    document.getElementById('serverStatusPill')?.addEventListener('click', async () => {
      await checkBackendConnection();
      showToast(isBackendConnected ? 'Backend Connected!' : 'Running Demo Mode', 'info');
    });
  }

  // --- Conflict Detection Logic (Client Pre-check) ---
  function triggerConflictCheck() {
    const roomId = parseInt(document.getElementById('bookingRoomSelect')?.value, 10);
    const date = document.getElementById('bookingDateInput')?.value;
    let start = document.getElementById('bookingStartTimeInput')?.value;
    let end = document.getElementById('bookingEndTimeInput')?.value;

    const alertBox = document.getElementById('bookingConflictAlert');
    const msgSpan = document.getElementById('bookingConflictMsg');
    const submitBtn = document.getElementById('confirmBookingBtn');

    if (!roomId || !date || !start || !end) {
      if (alertBox) alertBox.classList.add('hidden');
      if (submitBtn) submitBtn.disabled = false;
      return;
    }

    if (start.length === 5) start += ':00';
    if (end.length === 5) end += ':00';

    if (start >= end) {
      if (alertBox) alertBox.classList.remove('hidden');
      if (msgSpan) msgSpan.textContent = 'Start time must be before end time.';
      if (submitBtn) submitBtn.disabled = true;
      return;
    }

    // Check for overlap with existing confirmed bookings
    const conflict = bookings.some(b => {
      if (!b.room || b.room.id !== roomId) return false;
      if (b.bookingDate !== date) return false;
      if (b.status !== 'CONFIRMED') return false;

      let bStart = b.startTime.length === 5 ? b.startTime + ':00' : b.startTime;
      let bEnd = b.endTime.length === 5 ? b.endTime + ':00' : b.endTime;

      return (bStart < end && bEnd > start);
    });

    if (conflict) {
      if (alertBox) alertBox.classList.remove('hidden');
      if (msgSpan) msgSpan.textContent = 'Room is already booked for the selected date and time.';
      if (submitBtn) submitBtn.disabled = true;
    } else {
      if (alertBox) alertBox.classList.add('hidden');
      if (submitBtn) submitBtn.disabled = false;
    }
  }

  // --- CRUD API Actions ---

  // Room Submit
  async function handleRoomSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('roomIdInput').value;
    const payload = {
      name: document.getElementById('roomNameInput').value.trim(),
      capacity: parseInt(document.getElementById('roomCapacityInput').value, 10),
      projector: document.getElementById('roomProjectorInput').checked,
      whiteboard: document.getElementById('roomWhiteboardInput').checked
    };

    if (useFallbackMode) {
      if (id) {
        const index = rooms.findIndex(r => r.id === parseInt(id, 10));
        if (index !== -1) rooms[index] = { ...rooms[index], ...payload };
      } else {
        const newId = rooms.length ? Math.max(...rooms.map(r => r.id)) + 1 : 1;
        rooms.push({ id: newId, ...payload });
      }
      closeModal('roomModal');
      renderUI();
      showToast(id ? 'Room updated (Demo Mode)' : 'Room created (Demo Mode)', 'success');
      return;
    }

    try {
      const url = id ? `${API_BASE}/api/rooms/${id}` : `${API_BASE}/api/rooms`;
      const method = id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        closeModal('roomModal');
        await refreshAllData();
        showToast(id ? 'Room updated successfully' : 'Room created successfully', 'success');
      } else {
        const errData = await res.json().catch(() => ({}));
        showToast(errData.message || 'Failed to save room', 'error');
      }
    } catch (err) {
      showToast('Network error saving room', 'error');
    }
  }

  // Delete Room
  async function deleteRoom(id) {
    if (!confirm('Are you sure you want to delete this room?')) return;

    if (useFallbackMode) {
      rooms = rooms.filter(r => r.id !== id);
      renderUI();
      showToast('Room deleted (Demo Mode)', 'info');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/rooms/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await refreshAllData();
        showToast('Room deleted', 'info');
      } else {
        showToast('Failed to delete room', 'error');
      }
    } catch (err) {
      showToast('Error deleting room', 'error');
    }
  }

  function openEditRoomModal(id) {
    const room = rooms.find(r => r.id === id);
    if (!room) return;

    document.getElementById('roomIdInput').value = room.id;
    document.getElementById('roomNameInput').value = room.name;
    document.getElementById('roomCapacityInput').value = room.capacity;
    document.getElementById('roomProjectorInput').checked = room.projector;
    document.getElementById('roomWhiteboardInput').checked = room.whiteboard;
    document.getElementById('roomModalTitle').textContent = `Edit Room #${room.id}`;
    openModal('roomModal');
  }

  // Employee Submit
  async function handleEmployeeSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('employeeIdInput').value;
    const payload = {
      name: document.getElementById('employeeNameInput').value.trim(),
      email: document.getElementById('employeeEmailInput').value.trim()
    };

    if (useFallbackMode) {
      if (id) {
        const idx = employees.findIndex(e => e.id === parseInt(id, 10));
        if (idx !== -1) employees[idx] = { ...employees[idx], ...payload };
      } else {
        const newId = employees.length ? Math.max(...employees.map(e => e.id)) + 1 : 1;
        employees.push({ id: newId, ...payload });
      }
      closeModal('employeeModal');
      renderUI();
      showToast('Employee saved (Demo Mode)', 'success');
      return;
    }

    try {
      const url = id ? `${API_BASE}/api/employees/${id}` : `${API_BASE}/api/employees`;
      const method = id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        closeModal('employeeModal');
        await refreshAllData();
        showToast(id ? 'Employee updated' : 'Employee created', 'success');
      } else {
        const err = await res.json().catch(() => ({}));
        showToast(err.message || 'Failed to save employee', 'error');
      }
    } catch (err) {
      showToast('Error saving employee', 'error');
    }
  }

  function openEditEmployeeModal(id) {
    const emp = employees.find(e => e.id === id);
    if (!emp) return;

    document.getElementById('employeeIdInput').value = emp.id;
    document.getElementById('employeeNameInput').value = emp.name;
    document.getElementById('employeeEmailInput').value = emp.email;
    document.getElementById('employeeModalTitle').textContent = `Edit Employee #${emp.id}`;
    openModal('employeeModal');
  }

  async function deleteEmployee(id) {
    if (!confirm('Are you sure you want to delete this employee?')) return;

    if (useFallbackMode) {
      employees = employees.filter(e => e.id !== id);
      renderUI();
      showToast('Employee deleted (Demo Mode)', 'info');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/employees/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await refreshAllData();
        showToast('Employee removed', 'info');
      } else {
        showToast('Failed to delete employee', 'error');
      }
    } catch (err) {
      showToast('Error deleting employee', 'error');
    }
  }

  // Booking Submit
  async function handleBookingSubmit(e) {
    e.preventDefault();
    const roomId = parseInt(document.getElementById('bookingRoomSelect').value, 10);
    const employeeId = parseInt(document.getElementById('bookingEmployeeSelect').value, 10);
    const date = document.getElementById('bookingDateInput').value;
    let start = document.getElementById('bookingStartTimeInput').value;
    let end = document.getElementById('bookingEndTimeInput').value;

    if (start.length === 5) start += ':00';
    if (end.length === 5) end += ':00';

    const payload = {
      roomId,
      employeeId,
      bookingDate: date,
      startTime: start,
      endTime: end
    };

    if (useFallbackMode) {
      const targetRoom = rooms.find(r => r.id === roomId);
      const targetEmp = employees.find(e => e.id === employeeId);
      const newId = bookings.length ? Math.max(...bookings.map(b => b.id)) + 1 : 1;

      bookings.push({
        id: newId,
        room: targetRoom,
        employee: targetEmp,
        roomId,
        employeeId,
        bookingDate: date,
        startTime: start,
        endTime: end,
        status: 'CONFIRMED',
        checkedIn: false
      });

      closeModal('bookingModal');
      renderUI();
      showToast('Room booked successfully (Demo Mode)', 'success');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.status === 201) {
        closeModal('bookingModal');
        await refreshAllData();
        showToast('Room reservation confirmed!', 'success');
      } else if (res.status === 409) {
        const errData = await res.json().catch(() => ({}));
        showToast(`Conflict: ${errData.message || 'Room already booked'}`, 'error');
      } else {
        const errData = await res.json().catch(() => ({}));
        showToast(errData.message || 'Failed to create booking', 'error');
      }
    } catch (err) {
      showToast('Network error processing booking', 'error');
    }
  }

  // Check In
  async function performCheckIn(id) {
    if (useFallbackMode) {
      const b = bookings.find(item => item.id === id);
      if (b) b.checkedIn = true;
      renderUI();
      showToast('Employee checked in successfully! (Demo Mode)', 'success');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/bookings/${id}/check-in`, { method: 'PUT' });
      if (res.ok) {
        await refreshAllData();
        showToast('Check-in confirmed!', 'success');
      } else {
        const err = await res.json().catch(() => ({}));
        showToast(err.message || 'Check-in failed', 'error');
      }
    } catch (err) {
      showToast('Error during check-in request', 'error');
    }
  }

  // Cancel Booking
  async function performCancelBooking(id) {
    if (!confirm('Are you sure you want to cancel this booking?')) return;

    if (useFallbackMode) {
      const b = bookings.find(item => item.id === id);
      if (b) b.status = 'CANCELLED';
      renderUI();
      showToast('Booking cancelled (Demo Mode)', 'info');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/bookings/${id}/cancel`, { method: 'PUT' });
      if (res.ok) {
        await refreshAllData();
        showToast('Booking cancelled', 'info');
      } else {
        const err = await res.json().catch(() => ({}));
        showToast(err.message || 'Cancellation failed', 'error');
      }
    } catch (err) {
      showToast('Error cancelling booking', 'error');
    }
  }

  // --- Seed Sample Data Action ---
  async function seedSampleData() {
    showToast('Seeding sample rooms & employees...', 'info');

    for (const r of initialSampleRooms) {
      try {
        await fetch(`${API_BASE}/api/rooms`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: r.name, capacity: r.capacity, projector: r.projector, whiteboard: r.whiteboard })
        });
      } catch (e) { /* ignore existing duplicate names */ }
    }

    for (const e of initialSampleEmployees) {
      try {
        await fetch(`${API_BASE}/api/employees`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: e.name, email: e.email })
        });
      } catch (err) {}
    }

    await refreshAllData();
    showToast('Sample dataset successfully seeded into backend DB!', 'success');
  }

  // --- Helpers & UI Modals ---
  function openBookingModalWithRoom(roomId) {
    openModal('bookingModal');
    const select = document.getElementById('bookingRoomSelect');
    if (select) {
      select.value = roomId;
      triggerConflictCheck();
    }
  }

  function switchTab(tabId) {
    currentTab = tabId;
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

    const btn = document.querySelector(`.nav-tab[data-tab="${tabId}"]`);
    const pane = document.getElementById(`tab-${tabId}`);

    if (btn) btn.classList.add('active');
    if (pane) pane.classList.add('active');

    if (tabId === 'bookings') renderScheduleTimeline();
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('active');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('active');
  }

  function showToast(msg, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span>${escapeHtml(msg)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  function getTodayDateString() {
    const d = new Date();
    return d.toISOString().split('T')[0];
  }

  function getTomorrowDateString() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  }

  function getCurrentTimeString() {
    const d = new Date();
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}:00`;
  }

  function formatTimeShort(tStr) {
    if (!tStr) return '';
    const parts = tStr.split(':');
    return `${parts[0]}:${parts[1]}`;
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

})();
