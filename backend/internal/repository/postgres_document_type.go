package repository

import (
	"context"
	"database/sql"
	"fmt"
	"genealogy/internal/domain"
	"github.com/google/uuid"
)

// Document Type Repository

type PostgresDocumentTypeRepository struct {
	db *sql.DB
}

func NewPostgresDocumentTypeRepository(db *sql.DB) *PostgresDocumentTypeRepository {
	return &PostgresDocumentTypeRepository{db: db}
}

func (r *PostgresDocumentTypeRepository) GetAll(ctx context.Context) ([]domain.DocumentType, error) {
	rows, err := r.db.QueryContext(ctx, "SELECT id, name, description, created_at, updated_at FROM document_types ORDER BY name")
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var documentTypes []domain.DocumentType
	for rows.Next() {
		var dt domain.DocumentType
		var description sql.NullString
		if err := rows.Scan(&dt.ID, &dt.Name, &description, &dt.CreatedAt, &dt.UpdatedAt); err != nil {
			return nil, err
		}
		if description.Valid {
			dt.Description = &description.String
		}
		documentTypes = append(documentTypes, dt)
	}
	return documentTypes, rows.Err()
}

func (r *PostgresDocumentTypeRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.DocumentType, error) {
	var dt domain.DocumentType
	var description sql.NullString
	err := r.db.QueryRowContext(ctx, "SELECT id, name, description, created_at, updated_at FROM document_types WHERE id = $1", id).
		Scan(&dt.ID, &dt.Name, &description, &dt.CreatedAt, &dt.UpdatedAt)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("document type not found")
		}
		return nil, err
	}
	if description.Valid {
		dt.Description = &description.String
	}
	return &dt, nil
}

