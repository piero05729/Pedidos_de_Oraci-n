// Aplicación de Pedidos de Oración - JavaScript
class PrayerApp {
    constructor() {
        this.data = {
            peticiones: [],
            testimonios: [],
            recordatorios: [],
            cadenas: []
        };
        
        this.currentUser = null;
        this.currentSection = 'peticiones';
        this.init();
    }

    init() {
        this.loadData();
        this.bindEvents();
        this.checkAuth();
        this.checkReminders();
        
        // Verificar recordatorios cada minuto
        setInterval(() => this.checkReminders(), 60000);
    }

    // Cargar datos del localStorage
    loadData() {
        const savedData = localStorage.getItem('prayerAppData');
        if (savedData) {
            this.data = { ...this.data, ...JSON.parse(savedData) };
        }
    }

    // Guardar datos en localStorage
    saveData() {
        localStorage.setItem('prayerAppData', JSON.stringify(this.data));
    }

    // Verificar autenticación
    checkAuth() {
        const currentUser = localStorage.getItem('currentUser');
        if (currentUser) {
            this.currentUser = JSON.parse(currentUser);
            this.showApp();
        } else {
            this.showApp();
        }
    }

    // Mostrar aplicación
    showApp() {
        document.getElementById('loginModal').classList.remove('active');
        
        if (this.currentUser) {
            document.getElementById('loginBtn').style.display = 'none';
            document.getElementById('userInfo').style.display = 'flex';
            document.getElementById('userName').textContent = this.currentUser.username;
        } else {
            document.getElementById('loginBtn').style.display = 'block';
            document.getElementById('userInfo').style.display = 'none';
        }
        
        this.renderCurrentSection();
    }

    // Mostrar login
    showLogin() {
        document.getElementById('loginModal').classList.add('active');
    }

    // Iniciar sesión
    login(username, password) {
        if (username === 'sauce' && password === '1234') {
            this.currentUser = {
                id: 'admin',
                username: 'sauce'
            };
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            this.showApp();
            this.showNotification('¡Bienvenido, sauce!', 'success');
            return true;
        }
        return false;
    }

    // Cerrar sesión
    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.showNotification('Sesión cerrada', 'info');
        this.renderCurrentSection();
    }

    // Event listeners
    bindEvents() {
        // Login
        document.getElementById('loginBtn').addEventListener('click', () => {
            this.showLogin();
        });

        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            
            if (this.login(username, password)) {
                // Login exitoso
            } else {
                this.showNotification('Usuario o contraseña incorrectos', 'warning');
            }
        });

        document.getElementById('cancelLogin').addEventListener('click', () => {
            this.closeModal('loginModal');
        });

        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.logout();
        });

        // Navegación
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchSection(e.target.dataset.section);
            });
        });

        // Botones de nueva creación
        document.getElementById('nuevaPeticionBtn').addEventListener('click', () => {
            this.openModal('modalPeticion');
        });

        document.getElementById('nuevoTestimonioBtn').addEventListener('click', () => {
            this.openModal('modalTestimonio');
            this.populatePeticionesSelect();
        });

        document.getElementById('nuevoRecordatorioBtn').addEventListener('click', () => {
            this.openModal('modalRecordatorio');
        });

        document.getElementById('nuevaCadenaBtn').addEventListener('click', () => {
            this.openModal('modalCadena');
        });

        // Filtros
        document.getElementById('filtroTipo').addEventListener('change', () => {
            this.renderPeticiones();
        });

        document.getElementById('filtroCategoria').addEventListener('change', () => {
            this.renderPeticiones();
        });

        // Formularios
        document.getElementById('formPeticion').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createPeticion();
        });

        document.getElementById('formTestimonio').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createTestimonio();
        });

        document.getElementById('formRecordatorio').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createRecordatorio();
        });

        document.getElementById('formCadena').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createCadena();
        });

        // Botones de cancelar
        document.getElementById('cancelarPeticion').addEventListener('click', () => {
            this.closeModal('modalPeticion');
        });

        document.getElementById('cancelarTestimonio').addEventListener('click', () => {
            this.closeModal('modalTestimonio');
        });

        document.getElementById('cancelarRecordatorio').addEventListener('click', () => {
            this.closeModal('modalRecordatorio');
        });

        document.getElementById('cancelarCadena').addEventListener('click', () => {
            this.closeModal('modalCadena');
        });

        // Cerrar modales con X
        document.querySelectorAll('.close-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                this.closeModal(modal.id);
            });
        });

        // Cerrar modales al hacer clic fuera
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal.id);
                }
            });
        });
    }

    // Cambiar sección
    switchSection(section) {
        // Actualizar navegación
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-section="${section}"]`).classList.add('active');

        // Mostrar sección
        document.querySelectorAll('.content-section').forEach(sec => {
            sec.classList.remove('active');
        });
        document.getElementById(section).classList.add('active');

        this.currentSection = section;
        this.renderCurrentSection();
    }

    // Renderizar sección actual
    renderCurrentSection() {
        switch (this.currentSection) {
            case 'peticiones':
                this.renderPeticiones();
                break;
            case 'testimonios':
                this.renderTestimonios();
                break;
            case 'recordatorios':
                this.renderRecordatorios();
                break;
            case 'cadenas':
                this.renderCadenas();
                break;
        }
    }

    // Renderizar peticiones
    renderPeticiones() {
        const container = document.getElementById('peticionesList');
        const tipoFiltro = document.getElementById('filtroTipo').value;
        const categoriaFiltro = document.getElementById('filtroCategoria').value;

        // Contar peticiones privadas para mostrar información
        const peticionesPrivadas = this.data.peticiones.filter(p => p.tipo === 'privada').length;

        // Filtrar peticiones según permisos del usuario
        let peticionesFiltradas = this.data.peticiones.filter(peticion => {
            // Si es pública, todos pueden verla
            if (peticion.tipo === 'publica') {
                return true;
            }
            // Si es privada, solo la puede ver el usuario logueado (sauce)
            if (peticion.tipo === 'privada') {
                return this.currentUser && this.currentUser.username === 'sauce';
            }
            return true;
        });

        if (tipoFiltro !== 'todos') {
            peticionesFiltradas = peticionesFiltradas.filter(p => p.tipo === tipoFiltro);
        }

        if (categoriaFiltro !== 'todas') {
            peticionesFiltradas = peticionesFiltradas.filter(p => p.categoria === categoriaFiltro);
        }

        if (peticionesFiltradas.length === 0) {
            let emptyMessage = '';
            if (tipoFiltro === 'privada' && !this.currentUser) {
                emptyMessage = `
                    <div class="empty-state">
                        <i class="fas fa-lock"></i>
                        <h3>Peticiones Privadas</h3>
                        <p>Las peticiones privadas solo son visibles para el administrador</p>
                        <p><small>Puedes crear peticiones privadas, pero solo el administrador podrá verlas</small></p>
                        ${peticionesPrivadas > 0 ? `<p><strong>Hay ${peticionesPrivadas} petición(es) privada(s) en el sistema</strong></p>` : ''}
                    </div>
                `;
            } else if (tipoFiltro === 'todos' && !this.currentUser && peticionesPrivadas > 0) {
                emptyMessage = `
                    <div class="empty-state">
                        <i class="fas fa-heart"></i>
                        <h3>No hay peticiones públicas</h3>
                        <p>Comienza creando tu primera petición de oración</p>
                        <p><small><i class="fas fa-info-circle"></i> Hay ${peticionesPrivadas} petición(es) privada(s) que solo el administrador puede ver</small></p>
                    </div>
                `;
            } else {
                emptyMessage = `
                    <div class="empty-state">
                        <i class="fas fa-heart"></i>
                        <h3>No hay peticiones</h3>
                        <p>Comienza creando tu primera petición de oración</p>
                    </div>
                `;
            }
            container.innerHTML = emptyMessage;
            return;
        }

        container.innerHTML = peticionesFiltradas.map(peticion => `
            <div class="card">
                <div class="card-header">
                    <div>
                        <h3 class="card-title">${peticion.titulo}</h3>
                        <div class="card-meta">
                            <span class="badge badge-${peticion.tipo}">${peticion.tipo === 'publica' ? 'Pública' : 'Privada'}</span>
                            <span class="badge badge-${peticion.categoria}">${this.getCategoriaLabel(peticion.categoria)}</span>
                            <span class="badge badge-urgencia-${peticion.urgencia}">${this.getUrgenciaLabel(peticion.urgencia)}</span>
                        </div>
                    </div>
                </div>
                <div class="card-content">
                    <p class="card-description">${peticion.descripcion}</p>
                    <div class="card-meta">
                        <small class="text-secondary">
                            <i class="fas fa-user"></i> Por: ${peticion.creadoPorUsername || 'Usuario'}
                        </small>
                        <small class="text-secondary">
                            <i class="fas fa-calendar"></i> ${this.formatDate(peticion.fechaCreacion)}
                        </small>
                        <small class="text-secondary">
                            <i class="fas fa-praying-hands"></i> ${peticion.oraciones || 0} oraciones
                        </small>
                    </div>
                </div>
                <div class="card-actions">
                    <button class="btn btn-primary btn-sm" onclick="app.prayForPeticion('${peticion.id}')">
                        <i class="fas fa-praying-hands"></i> Orar
                    </button>
                    <button class="btn btn-success btn-sm" onclick="app.addTestimonioForPeticion('${peticion.id}')">
                        <i class="fas fa-star"></i> Testimonio
                    </button>
                    <button class="btn btn-warning btn-sm" onclick="app.addReminderForPeticion('${peticion.id}')">
                        <i class="fas fa-bell"></i> Recordatorio
                    </button>
                    ${this.currentUser ? `
                        <button class="btn btn-danger btn-sm" onclick="app.deletePeticion('${peticion.id}')">
                            <i class="fas fa-trash"></i> Eliminar
                        </button>
                    ` : ''}
                </div>
            </div>
        `).join('');
    }

    // Renderizar testimonios
    renderTestimonios() {
        const container = document.getElementById('testimoniosList');

        if (this.data.testimonios.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-star"></i>
                    <h3>No hay testimonios</h3>
                    <p>Comparte cómo Dios ha respondido a las oraciones</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.data.testimonios.map(testimonio => `
            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">${testimonio.titulo}</h3>
                    <small class="text-secondary">${this.formatDate(testimonio.fechaCreacion)}</small>
                </div>
                <div class="card-content">
                    <p class="card-description">${testimonio.descripcion}</p>
                    ${testimonio.peticionRelacionada ? `
                        <small class="text-secondary">
                            <i class="fas fa-link"></i> Relacionado con: ${this.getPeticionTitulo(testimonio.peticionRelacionada)}
                        </small>
                    ` : ''}
                </div>
                <div class="card-actions">
                    <button class="btn btn-primary btn-sm" onclick="app.likeTestimonio('${testimonio.id}')">
                        <i class="fas fa-thumbs-up"></i> Me gusta (${testimonio.likes || 0})
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Renderizar recordatorios
    renderRecordatorios() {
        const container = document.getElementById('recordatoriosList');

        if (this.data.recordatorios.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-bell"></i>
                    <h3>No hay recordatorios</h3>
                    <p>Crea recordatorios para no olvidar orar por alguien</p>
                </div>
            `;
            return;
        }

        // Ordenar por fecha
        const recordatoriosOrdenados = [...this.data.recordatorios].sort((a, b) => 
            new Date(a.fecha + ' ' + a.hora) - new Date(b.fecha + ' ' + b.hora)
        );

        container.innerHTML = recordatoriosOrdenados.map(recordatorio => {
            const esUrgente = this.isReminderUrgent(recordatorio);
            return `
                <div class="recordatorio-card ${esUrgente ? 'recordatorio-urgente' : ''}">
                    <div class="recordatorio-header">
                        <h3>${recordatorio.titulo}</h3>
                        <div class="recordatorio-fecha">
                            ${this.formatDateTime(recordatorio.fecha, recordatorio.hora)}
                        </div>
                    </div>
                    <div class="card-content">
                        <p>${recordatorio.descripcion}</p>
                        ${recordatorio.repetir !== 'no' ? `
                            <small class="text-secondary">
                                <i class="fas fa-repeat"></i> Se repite: ${this.getRepeticionLabel(recordatorio.repetir)}
                            </small>
                        ` : ''}
                    </div>
                    <div class="card-actions">
                        <button class="btn btn-success btn-sm" onclick="app.markReminderDone('${recordatorio.id}')">
                            <i class="fas fa-check"></i> Completado
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="app.deleteReminder('${recordatorio.id}')">
                            <i class="fas fa-trash"></i> Eliminar
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Renderizar cadenas
    renderCadenas() {
        const container = document.getElementById('cadenasList');

        if (this.data.cadenas.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-link"></i>
                    <h3>No hay cadenas de oración</h3>
                    <p>Crea una cadena para unir a varias personas en oración</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.data.cadenas.map(cadena => `
            <div class="cadena-card">
                <div class="card-header">
                    <h3 class="card-title">${cadena.titulo}</h3>
                    <div class="card-meta">
                        <span class="badge badge-${cadena.categoria}">${this.getCategoriaLabel(cadena.categoria)}</span>
                    </div>
                </div>
                <div class="card-content">
                    <p class="card-description">${cadena.descripcion}</p>
                    <div class="card-meta">
                        <small class="text-secondary">
                            <i class="fas fa-calendar"></i> Inicio: ${this.formatDate(cadena.fechaInicio)}
                        </small>
                        ${cadena.fechaFin ? `
                            <small class="text-secondary">
                                <i class="fas fa-calendar-check"></i> Fin: ${this.formatDate(cadena.fechaFin)}
                            </small>
                        ` : ''}
                    </div>
                </div>
                <div class="cadena-participantes">
                    <i class="fas fa-users"></i>
                    <span class="participante-count">
                        ${cadena.participantes ? cadena.participantes.length : 0} / ${cadena.maxParticipantes} participantes
                    </span>
                    <button class="btn btn-primary btn-sm" onclick="app.joinCadena('${cadena.id}')">
                        <i class="fas fa-plus"></i> Unirse
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Crear petición
    createPeticion() {
        const peticion = {
            id: this.generateId(),
            titulo: document.getElementById('tituloPeticion').value,
            descripcion: document.getElementById('descripcionPeticion').value,
            categoria: document.getElementById('categoriaPeticion').value,
            tipo: document.getElementById('tipoPeticion').value,
            urgencia: document.getElementById('urgenciaPeticion').value,
            fechaCreacion: new Date().toISOString(),
            oraciones: 0,
            creadoPor: this.currentUser ? this.currentUser.id : 'anonimo',
            creadoPorUsername: this.currentUser ? this.currentUser.username : 'Anónimo'
        };

        this.data.peticiones.unshift(peticion);
        this.saveData();
        this.closeModal('modalPeticion');
        this.renderPeticiones();
        
        // Mensaje diferente según el tipo de petición
        if (peticion.tipo === 'privada') {
            this.showNotification('Petición privada creada. Solo el administrador podrá verla.', 'success');
        } else {
            this.showNotification('Petición creada exitosamente', 'success');
        }
    }

    // Crear testimonio
    createTestimonio() {
        const testimonio = {
            id: this.generateId(),
            titulo: document.getElementById('tituloTestimonio').value,
            descripcion: document.getElementById('descripcionTestimonio').value,
            peticionRelacionada: document.getElementById('peticionRelacionada').value || null,
            fechaCreacion: new Date().toISOString(),
            likes: 0
        };

        this.data.testimonios.unshift(testimonio);
        this.saveData();
        this.closeModal('modalTestimonio');
        this.renderTestimonios();
        this.showNotification('Testimonio compartido exitosamente', 'success');
    }

    // Crear recordatorio
    createRecordatorio() {
        const recordatorio = {
            id: this.generateId(),
            titulo: document.getElementById('tituloRecordatorio').value,
            descripcion: document.getElementById('descripcionRecordatorio').value,
            fecha: document.getElementById('fechaRecordatorio').value,
            hora: document.getElementById('horaRecordatorio').value,
            repetir: document.getElementById('repetirRecordatorio').value,
            fechaCreacion: new Date().toISOString(),
            completado: false
        };

        this.data.recordatorios.unshift(recordatorio);
        this.saveData();
        this.closeModal('modalRecordatorio');
        this.renderRecordatorios();
        this.showNotification('Recordatorio creado exitosamente', 'success');
    }

    // Crear cadena
    createCadena() {
        const cadena = {
            id: this.generateId(),
            titulo: document.getElementById('tituloCadena').value,
            descripcion: document.getElementById('descripcionCadena').value,
            categoria: document.getElementById('categoriaCadena').value,
            fechaInicio: document.getElementById('fechaInicioCadena').value,
            fechaFin: document.getElementById('fechaFinCadena').value || null,
            maxParticipantes: parseInt(document.getElementById('maxParticipantes').value),
            participantes: [],
            fechaCreacion: new Date().toISOString()
        };

        this.data.cadenas.unshift(cadena);
        this.saveData();
        this.closeModal('modalCadena');
        this.renderCadenas();
        this.showNotification('Cadena de oración creada exitosamente', 'success');
    }

    // Funciones auxiliares
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    formatDateTime(fecha, hora) {
        const date = new Date(fecha + ' ' + hora);
        return date.toLocaleString('es-ES', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    getCategoriaLabel(categoria) {
        const labels = {
            salud: 'Salud',
            familia: 'Familia',
            trabajo: 'Trabajo',
            economia: 'Economía',
            espiritual: 'Espiritual',
            otro: 'Otro'
        };
        return labels[categoria] || categoria;
    }

    getUrgenciaLabel(urgencia) {
        const labels = {
            baja: 'Baja',
            media: 'Media',
            alta: 'Alta'
        };
        return labels[urgencia] || urgencia;
    }

    getRepeticionLabel(repetir) {
        const labels = {
            no: 'No repetir',
            diario: 'Diario',
            semanal: 'Semanal',
            mensual: 'Mensual'
        };
        return labels[repetir] || repetir;
    }

    getPeticionTitulo(peticionId) {
        const peticion = this.data.peticiones.find(p => p.id === peticionId);
        return peticion ? peticion.titulo : 'Petición no encontrada';
    }

    isReminderUrgent(recordatorio) {
        const now = new Date();
        const reminderTime = new Date(recordatorio.fecha + ' ' + recordatorio.hora);
        const diffHours = (reminderTime - now) / (1000 * 60 * 60);
        return diffHours <= 1 && diffHours >= 0;
    }

    // Funciones de interacción
    prayForPeticion(peticionId) {
        const peticion = this.data.peticiones.find(p => p.id === peticionId);
        if (peticion) {
            peticion.oraciones = (peticion.oraciones || 0) + 1;
            this.saveData();
            this.renderPeticiones();
            this.showNotification('¡Gracias por orar!', 'success');
        }
    }

    deletePeticion(peticionId) {
        if (!this.currentUser) {
            this.showNotification('Debes iniciar sesión para eliminar peticiones', 'warning');
            return;
        }
        
        if (confirm('¿Estás seguro de que quieres eliminar esta petición?')) {
            this.data.peticiones = this.data.peticiones.filter(p => p.id !== peticionId);
            this.saveData();
            this.renderPeticiones();
            this.showNotification('Petición eliminada', 'success');
        }
    }

    addTestimonioForPeticion(peticionId) {
        this.openModal('modalTestimonio');
        document.getElementById('peticionRelacionada').value = peticionId;
        this.populatePeticionesSelect();
    }

    addReminderForPeticion(peticionId) {
        const peticion = this.data.peticiones.find(p => p.id === peticionId);
        if (peticion) {
            this.openModal('modalRecordatorio');
            document.getElementById('tituloRecordatorio').value = `Orar por: ${peticion.titulo}`;
            document.getElementById('descripcionRecordatorio').value = peticion.descripcion;
        }
    }

    likeTestimonio(testimonioId) {
        const testimonio = this.data.testimonios.find(t => t.id === testimonioId);
        if (testimonio) {
            testimonio.likes = (testimonio.likes || 0) + 1;
            this.saveData();
            this.renderTestimonios();
        }
    }

    markReminderDone(recordatorioId) {
        const recordatorio = this.data.recordatorios.find(r => r.id === recordatorioId);
        if (recordatorio) {
            recordatorio.completado = true;
            this.saveData();
            this.renderRecordatorios();
            this.showNotification('Recordatorio marcado como completado', 'success');
        }
    }

    deleteReminder(recordatorioId) {
        if (confirm('¿Estás seguro de que quieres eliminar este recordatorio?')) {
            this.data.recordatorios = this.data.recordatorios.filter(r => r.id !== recordatorioId);
            this.saveData();
            this.renderRecordatorios();
            this.showNotification('Recordatorio eliminado', 'success');
        }
    }

    joinCadena(cadenaId) {
        const cadena = this.data.cadenas.find(c => c.id === cadenaId);
        if (cadena) {
            if (cadena.participantes.length >= cadena.maxParticipantes) {
                this.showNotification('Esta cadena ya tiene el máximo de participantes', 'warning');
                return;
            }
            
            const nombre = prompt('Ingresa tu nombre para unirte a la cadena:');
            if (nombre) {
                cadena.participantes.push({
                    nombre: nombre,
                    fechaUnion: new Date().toISOString()
                });
                this.saveData();
                this.renderCadenas();
                this.showNotification('Te has unido a la cadena de oración', 'success');
            }
        }
    }

    populatePeticionesSelect() {
        const select = document.getElementById('peticionRelacionada');
        select.innerHTML = '<option value="">Seleccionar petición...</option>';
        
        this.data.peticiones.forEach(peticion => {
            const option = document.createElement('option');
            option.value = peticion.id;
            option.textContent = peticion.titulo;
            select.appendChild(option);
        });
    }

    checkReminders() {
        const now = new Date();
        const urgentReminders = this.data.recordatorios.filter(recordatorio => {
            if (recordatorio.completado) return false;
            const reminderTime = new Date(recordatorio.fecha + ' ' + recordatorio.hora);
            const diffMinutes = (reminderTime - now) / (1000 * 60);
            return diffMinutes <= 5 && diffMinutes >= 0;
        });

        urgentReminders.forEach(recordatorio => {
            this.showNotification(`Recordatorio: ${recordatorio.titulo}`, 'warning');
        });
    }

    // Modales
    openModal(modalId) {
        document.getElementById(modalId).classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
        document.body.style.overflow = 'auto';
        
        // Limpiar formularios
        const form = document.querySelector(`#${modalId} form`);
        if (form) {
            form.reset();
        }
    }

    showNotification(message, type = 'info') {
        // Crear notificación temporal
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        // Estilos para la notificación
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#4ECDC4' : type === 'warning' ? '#FFE66D' : '#4A90E2'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.15);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            animation: slideInRight 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        // Remover después de 3 segundos
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.app = new PrayerApp();
});

// Añadir estilos para las animaciones de notificaciones
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
