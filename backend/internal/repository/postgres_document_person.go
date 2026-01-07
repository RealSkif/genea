package repository

import (
	"context"
	"database/sql"
	"genealogy/internal/domain"
	"github.com/google/uuid"
)

// Document Repository

type PostgresDocumentRepository struct {
	db *sql.DB
}

func NewPostgresDocumentRepository(db *sql.DB) *PostgresDocumentRepository {
	return &PostgresDocumentRepository{db: db}
}

func (r *PostgresDocumentRepository) GetAll(ctx context.Context) ([]domain.Document, error) {
	rows, err := r.db.QueryContext(ctx, "SELECT id, title, type, description, date, created_at, updated_at FROM documents")
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var documents []domain.Document
	for rows.Next() {
		var d domain.Document
		if err := rows.Scan(&d.ID, &d.Title, &d.Type, &d.Description, &d.Date, &d.CreatedAt, &d.UpdatedAt); err != nil {
			return nil, err
		}
		documents = append(documents, d)
	}
	return documents, nil
}


func (r *PostgresDocumentRepository) GetByVillageID(ctx context.Context, villageID uuid.UUID) ([]domain.Document, error) {
	query := `
		SELECT d.id, d.title, d.type, d.description, d.date, d.created_at, d.updated_at
		FROM documents d
		JOIN document_villages dv ON d.id = dv.document_id
		WHERE dv.village_id = $1
	`
	rows, err := r.db.QueryContext(ctx, query, villageID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var documents []domain.Document
	for rows.Next() {
		var d domain.Document
		if err := rows.Scan(&d.ID, &d.Title, &d.Type, &d.Description, &d.Date, &d.CreatedAt, &d.UpdatedAt); err != nil {
			return nil, err
		}
		documents = append(documents, d)
	}
	return documents, nil
}


func (r *PostgresDocumentRepository) GetByPersonID(ctx context.Context, personID uuid.UUID) ([]domain.Document, error) {
	query := `
		SELECT d.id, d.title, d.type, d.description, d.date, d.created_at, d.updated_at
		FROM documents d
		JOIN document_people dp ON d.id = dp.document_id
		WHERE dp.person_id = $1
	`
	rows, err := r.db.QueryContext(ctx, query, personID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var documents []domain.Document
	for rows.Next() {
		var d domain.Document
		if err := rows.Scan(&d.ID, &d.Title, &d.Type, &d.Description, &d.Date, &d.CreatedAt, &d.UpdatedAt); err != nil {
			return nil, err
		}
		documents = append(documents, d)
	}
	return documents, nil
}

func (r *PostgresDocumentRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Document, error) {
	var d domain.Document
	err := r.db.QueryRowContext(ctx, "SELECT id, title, type, description, date, created_at, updated_at FROM documents WHERE id = $1", id).
		Scan(&d.ID, &d.Title, &d.Type, &d.Description, &d.Date, &d.CreatedAt, &d.UpdatedAt)
	if err != nil {
		return nil, err
	}
	return &d, nil
}

func (r *PostgresDocumentRepository) Create(ctx context.Context, document *domain.Document) error {
	return r.db.QueryRowContext(ctx, "INSERT INTO documents (title, type, description, date) VALUES ($1, $2, $3, $4) RETURNING id, created_at, updated_at",
		document.Title, document.Type, document.Description, document.Date).
		Scan(&document.ID, &document.CreatedAt, &document.UpdatedAt)
}

func (r *PostgresDocumentRepository) Update(ctx context.Context, document *domain.Document) error {
	_, err := r.db.ExecContext(ctx, "UPDATE documents SET title = $1, type = $2, description = $3, date = $4, updated_at = NOW() WHERE id = $5",
		document.Title, document.Type, document.Description, document.Date, document.ID)
	return err
}

func (r *PostgresDocumentRepository) Delete(ctx context.Context, id uuid.UUID) error {
	_, err := r.db.ExecContext(ctx, "DELETE FROM documents WHERE id = $1", id)
	return err
}

// Person Repository

type PostgresPersonRepository struct {
	db *sql.DB
}

func NewPostgresPersonRepository(db *sql.DB) *PostgresPersonRepository {
	return &PostgresPersonRepository{db: db}
}

func (r *PostgresPersonRepository) GetAll(ctx context.Context) ([]domain.Person, error) {
	rows, err := r.db.QueryContext(ctx, "SELECT id, first_name, last_name, middle_name, birth_year, gender, mother_id, father_id, created_at, updated_at FROM people")
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var people []domain.Person
	for rows.Next() {
		var p domain.Person
		if err := rows.Scan(&p.ID, &p.FirstName, &p.LastName, &p.MiddleName, &p.BirthYear, &p.Gender, &p.MotherID, &p.FatherID, &p.CreatedAt, &p.UpdatedAt); err != nil {
			return nil, err
		}
		people = append(people, p)
	}
	return people, nil
}


func (r *PostgresPersonRepository) GetByVillageID(ctx context.Context, villageID uuid.UUID) ([]domain.Person, error) {
	query := `
		SELECT p.id, p.first_name, p.last_name, p.middle_name, p.birth_year, p.gender, p.mother_id, p.father_id, p.created_at, p.updated_at
		FROM people p
		JOIN person_villages pv ON p.id = pv.person_id
		WHERE pv.village_id = $1
	`
	rows, err := r.db.QueryContext(ctx, query, villageID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var people []domain.Person
	for rows.Next() {
		var p domain.Person
		if err := rows.Scan(&p.ID, &p.FirstName, &p.LastName, &p.MiddleName, &p.BirthYear, &p.Gender, &p.MotherID, &p.FatherID, &p.CreatedAt, &p.UpdatedAt); err != nil {
			return nil, err
		}
		people = append(people, p)
	}
	return people, nil
}

func (r *PostgresPersonRepository) GetByHouseholdID(ctx context.Context, householdID uuid.UUID) ([]domain.Person, error) {
	query := `
		SELECT p.id, p.first_name, p.last_name, p.middle_name, p.birth_year, p.gender, p.mother_id, p.father_id, p.created_at, p.updated_at
		FROM people p
		JOIN person_households ph ON p.id = ph.person_id
		WHERE ph.household_id = $1
	`
	rows, err := r.db.QueryContext(ctx, query, householdID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var people []domain.Person
	for rows.Next() {
		var p domain.Person
		if err := rows.Scan(&p.ID, &p.FirstName, &p.LastName, &p.MiddleName, &p.BirthYear, &p.Gender, &p.MotherID, &p.FatherID, &p.CreatedAt, &p.UpdatedAt); err != nil {
			return nil, err
		}
		people = append(people, p)
	}
	return people, nil
}


func (r *PostgresPersonRepository) GetByDocumentID(ctx context.Context, documentID uuid.UUID) ([]domain.Person, error) {
	query := `
		SELECT p.id, p.first_name, p.last_name, p.middle_name, p.birth_year, p.gender, p.mother_id, p.father_id, p.created_at, p.updated_at
		FROM people p
		JOIN document_people dp ON p.id = dp.person_id
		WHERE dp.document_id = $1
	`
	rows, err := r.db.QueryContext(ctx, query, documentID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var people []domain.Person
	for rows.Next() {
		var p domain.Person
		if err := rows.Scan(&p.ID, &p.FirstName, &p.LastName, &p.MiddleName, &p.BirthYear, &p.Gender, &p.MotherID, &p.FatherID, &p.CreatedAt, &p.UpdatedAt); err != nil {
			return nil, err
		}
		people = append(people, p)
	}
	return people, nil
}

func (r *PostgresPersonRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Person, error) {
	var p domain.Person
	err := r.db.QueryRowContext(ctx, "SELECT id, first_name, last_name, middle_name, birth_year, gender, mother_id, father_id, created_at, updated_at FROM people WHERE id = $1", id).
		Scan(&p.ID, &p.FirstName, &p.LastName, &p.MiddleName, &p.BirthYear, &p.Gender, &p.MotherID, &p.FatherID, &p.CreatedAt, &p.UpdatedAt)
	if err != nil {
		return nil, err
	}
	return &p, nil
}

func (r *PostgresPersonRepository) Create(ctx context.Context, person *domain.Person) error {
	return r.db.QueryRowContext(ctx, "INSERT INTO people (first_name, last_name, middle_name, birth_year, gender, mother_id, father_id) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, created_at, updated_at",
		person.FirstName, person.LastName, person.MiddleName, person.BirthYear, person.Gender, person.MotherID, person.FatherID).
		Scan(&person.ID, &person.CreatedAt, &person.UpdatedAt)
}

func (r *PostgresPersonRepository) Update(ctx context.Context, person *domain.Person) error {
	_, err := r.db.ExecContext(ctx, "UPDATE people SET first_name = $1, last_name = $2, middle_name = $3, birth_year = $4, gender = $5, mother_id = $6, father_id = $7, updated_at = NOW() WHERE id = $8",
		person.FirstName, person.LastName, person.MiddleName, person.BirthYear, person.Gender, person.MotherID, person.FatherID, person.ID)
	return err
}

func (r *PostgresPersonRepository) Delete(ctx context.Context, id uuid.UUID) error {
	_, err := r.db.ExecContext(ctx, "DELETE FROM people WHERE id = $1", id)
	return err
}
