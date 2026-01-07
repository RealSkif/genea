package repository

import (
	"context"
	"database/sql"
	"genealogy/internal/domain"
	"github.com/google/uuid"
)

type PostgresVillageRepository struct {
	db *sql.DB
}

func NewPostgresVillageRepository(db *sql.DB) *PostgresVillageRepository {
	return &PostgresVillageRepository{db: db}
}

func (r *PostgresVillageRepository) GetAll(ctx context.Context) ([]domain.Village, error) {
	rows, err := r.db.QueryContext(ctx, "SELECT id, name, latitude, longitude, created_at, updated_at FROM villages")
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var villages []domain.Village
	for rows.Next() {
		var v domain.Village
		if err := rows.Scan(&v.ID, &v.Name, &v.Latitude, &v.Longitude, &v.CreatedAt, &v.UpdatedAt); err != nil {
			return nil, err
		}
		villages = append(villages, v)
	}
	return villages, nil
}


func (r *PostgresVillageRepository) GetByDocumentID(ctx context.Context, documentID uuid.UUID) ([]domain.Village, error) {
	query := `
		SELECT v.id, v.name, v.latitude, v.longitude, v.created_at, v.updated_at
		FROM villages v
		JOIN document_villages dv ON v.id = dv.village_id
		WHERE dv.document_id = $1
	`
	rows, err := r.db.QueryContext(ctx, query, documentID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var villages []domain.Village
	for rows.Next() {
		var v domain.Village
		if err := rows.Scan(&v.ID, &v.Name, &v.Latitude, &v.Longitude, &v.CreatedAt, &v.UpdatedAt); err != nil {
			return nil, err
		}
		villages = append(villages, v)
	}
	return villages, nil
}


func (r *PostgresVillageRepository) GetByPersonID(ctx context.Context, personID uuid.UUID) ([]domain.Village, error) {
	query := `
		SELECT v.id, v.name, v.latitude, v.longitude, v.created_at, v.updated_at
		FROM villages v
		JOIN person_villages pv ON v.id = pv.village_id
		WHERE pv.person_id = $1
	`
	rows, err := r.db.QueryContext(ctx, query, personID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var villages []domain.Village
	for rows.Next() {
		var v domain.Village
		if err := rows.Scan(&v.ID, &v.Name, &v.Latitude, &v.Longitude, &v.CreatedAt, &v.UpdatedAt); err != nil {
			return nil, err
		}
		villages = append(villages, v)
	}
	return villages, nil
}

func (r *PostgresVillageRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Village, error) {
	var v domain.Village
	err := r.db.QueryRowContext(ctx, "SELECT id, name, latitude, longitude, created_at, updated_at FROM villages WHERE id = $1", id).
		Scan(&v.ID, &v.Name, &v.Latitude, &v.Longitude, &v.CreatedAt, &v.UpdatedAt)
	if err != nil {
		return nil, err
	}
	return &v, nil
}

func (r *PostgresVillageRepository) Create(ctx context.Context, village *domain.Village) error {
	return r.db.QueryRowContext(ctx, "INSERT INTO villages (name) VALUES ($1) RETURNING id, created_at, updated_at", village.Name).
		Scan(&village.ID, &village.CreatedAt, &village.UpdatedAt)
}

func (r *PostgresVillageRepository) Update(ctx context.Context, village *domain.Village) error {
	_, err := r.db.ExecContext(ctx, "UPDATE villages SET name = $1, updated_at = NOW() WHERE id = $2", village.Name, village.ID)
	return err
}

func (r *PostgresVillageRepository) Delete(ctx context.Context, id uuid.UUID) error {
	_, err := r.db.ExecContext(ctx, "DELETE FROM villages WHERE id = $1", id)
	return err
}

// Household Repository

type PostgresHouseholdRepository struct {
	db *sql.DB
}

func NewPostgresHouseholdRepository(db *sql.DB) *PostgresHouseholdRepository {
	return &PostgresHouseholdRepository{db: db}
}

func (r *PostgresHouseholdRepository) GetAll(ctx context.Context) ([]domain.Household, error) {
	rows, err := r.db.QueryContext(ctx, "SELECT id, number, village_id, created_at, updated_at FROM households")
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var households []domain.Household
	for rows.Next() {
		var h domain.Household
		if err := rows.Scan(&h.ID, &h.Number, &h.VillageID, &h.CreatedAt, &h.UpdatedAt); err != nil {
			return nil, err
		}
		households = append(households, h)
	}
	return households, nil
}

func (r *PostgresHouseholdRepository) GetByVillageID(ctx context.Context, villageID uuid.UUID) ([]domain.Household, error) {
    rows, err := r.db.QueryContext(ctx, "SELECT id, number, village_id, created_at, updated_at FROM households WHERE village_id = $1", villageID)
    if err != nil {
        return nil, err
    }
    defer rows.Close()

    var households []domain.Household
    for rows.Next() {
        var h domain.Household
        if err := rows.Scan(&h.ID, &h.Number, &h.VillageID, &h.CreatedAt, &h.UpdatedAt); err != nil {
            return nil, err
        }
        households = append(households, h)
    }
    return households, nil
}

func (r *PostgresHouseholdRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Household, error) {
	var h domain.Household
	err := r.db.QueryRowContext(ctx, "SELECT id, number, village_id, created_at, updated_at FROM households WHERE id = $1", id).
		Scan(&h.ID, &h.Number, &h.VillageID, &h.CreatedAt, &h.UpdatedAt)
	if err != nil {
		return nil, err
	}
	return &h, nil
}

func (r *PostgresHouseholdRepository) Create(ctx context.Context, household *domain.Household) error {
	return r.db.QueryRowContext(ctx, "INSERT INTO households (number, village_id) VALUES ($1, $2) RETURNING id, created_at, updated_at", household.Number, household.VillageID).
		Scan(&household.ID, &household.CreatedAt, &household.UpdatedAt)
}

func (r *PostgresHouseholdRepository) Update(ctx context.Context, household *domain.Household) error {
	_, err := r.db.ExecContext(ctx, "UPDATE households SET number = $1, village_id = $2, updated_at = NOW() WHERE id = $3", household.Number, household.VillageID, household.ID)
	return err
}

func (r *PostgresHouseholdRepository) Delete(ctx context.Context, id uuid.UUID) error {
	_, err := r.db.ExecContext(ctx, "DELETE FROM households WHERE id = $1", id)
	return err
}
