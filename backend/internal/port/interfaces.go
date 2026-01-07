package port

import (
	"context"

	"genealogy/internal/domain"
	"github.com/google/uuid"
)

type UserRepository interface {
	GetByUsername(ctx context.Context, username string) (*domain.User, error)
	Create(ctx context.Context, user *domain.User) error
}

type VillageRepository interface {
	GetAll(ctx context.Context) ([]domain.Village, error)
	GetByID(ctx context.Context, id uuid.UUID) (*domain.Village, error)
	GetByDocumentID(ctx context.Context, documentID uuid.UUID) ([]domain.Village, error)
	GetByPersonID(ctx context.Context, personID uuid.UUID) ([]domain.Village, error)
	Create(ctx context.Context, village *domain.Village) error
	Update(ctx context.Context, village *domain.Village) error
	Delete(ctx context.Context, id uuid.UUID) error
}

type HouseholdRepository interface {
	GetAll(ctx context.Context) ([]domain.Household, error)
	GetByVillageID(ctx context.Context, villageID uuid.UUID) ([]domain.Household, error)
	GetByID(ctx context.Context, id uuid.UUID) (*domain.Household, error)
	Create(ctx context.Context, household *domain.Household) error
	Update(ctx context.Context, household *domain.Household) error
	Delete(ctx context.Context, id uuid.UUID) error
}

type DocumentRepository interface {
	GetAll(ctx context.Context) ([]domain.Document, error)
	GetByVillageID(ctx context.Context, villageID uuid.UUID) ([]domain.Document, error)
	GetByPersonID(ctx context.Context, personID uuid.UUID) ([]domain.Document, error)
	GetByID(ctx context.Context, id uuid.UUID) (*domain.Document, error)
	Create(ctx context.Context, document *domain.Document) error
	Update(ctx context.Context, document *domain.Document) error
	Delete(ctx context.Context, id uuid.UUID) error
}

type PersonRepository interface {
	GetAll(ctx context.Context) ([]domain.Person, error)
	GetByVillageID(ctx context.Context, villageID uuid.UUID) ([]domain.Person, error)
	GetByHouseholdID(ctx context.Context, householdID uuid.UUID) ([]domain.Person, error)
	GetByDocumentID(ctx context.Context, documentID uuid.UUID) ([]domain.Person, error)
	GetByID(ctx context.Context, id uuid.UUID) (*domain.Person, error)
	Create(ctx context.Context, person *domain.Person) error
	Update(ctx context.Context, person *domain.Person) error
	Delete(ctx context.Context, id uuid.UUID) error
}

type AuthService interface {
	Login(ctx context.Context, username, password string) (string, error) // Returns JWT token
}

type GenealogyService interface {
	// Village
	GetVillages(ctx context.Context) ([]domain.Village, error)
	GetVillageByID(ctx context.Context, id uuid.UUID) (*domain.Village, error)
	GetVillagesByDocumentID(ctx context.Context, documentID uuid.UUID) ([]domain.Village, error)
	GetVillagesByPersonID(ctx context.Context, personID uuid.UUID) ([]domain.Village, error)
	CreateVillage(ctx context.Context, village domain.Village) error
	
	// Household
	GetHouseholds(ctx context.Context) ([]domain.Household, error)
	GetHouseholdsByVillageID(ctx context.Context, villageID uuid.UUID) ([]domain.Household, error)
	GetHouseholdByID(ctx context.Context, id uuid.UUID) (*domain.Household, error)
	CreateHousehold(ctx context.Context, household domain.Household) error
	
	// Document
	GetDocuments(ctx context.Context) ([]domain.Document, error)
	GetDocumentsByVillageID(ctx context.Context, villageID uuid.UUID) ([]domain.Document, error)
	GetDocumentsByPersonID(ctx context.Context, personID uuid.UUID) ([]domain.Document, error)
	GetDocumentByID(ctx context.Context, id uuid.UUID) (*domain.Document, error)
	CreateDocument(ctx context.Context, document domain.Document) error
	
	// Person
	GetPeople(ctx context.Context) ([]domain.Person, error)
	GetPeopleByVillageID(ctx context.Context, villageID uuid.UUID) ([]domain.Person, error)
	GetPeopleByHouseholdID(ctx context.Context, householdID uuid.UUID) ([]domain.Person, error)
	GetPeopleByDocumentID(ctx context.Context, documentID uuid.UUID) ([]domain.Person, error)
	GetPersonByID(ctx context.Context, id uuid.UUID) (*domain.Person, error)
	CreatePerson(ctx context.Context, person domain.Person) error
}
