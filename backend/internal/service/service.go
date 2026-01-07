package service

import (
	"context"
	"genealogy/internal/domain"
	"genealogy/internal/port"
	"github.com/google/uuid"
)

type Service struct {
	villageRepo   port.VillageRepository
	householdRepo port.HouseholdRepository
	documentRepo  port.DocumentRepository
	personRepo    port.PersonRepository
}

func NewService(v port.VillageRepository, h port.HouseholdRepository, d port.DocumentRepository, p port.PersonRepository) *Service {
	return &Service{
		villageRepo:   v,
		householdRepo: h,
		documentRepo:  d,
		personRepo:    p,
	}
}

// Village Methods
func (s *Service) GetVillages(ctx context.Context) ([]domain.Village, error) {
	return s.villageRepo.GetAll(ctx)
}

func (s *Service) GetVillageByID(ctx context.Context, id uuid.UUID) (*domain.Village, error) {
	return s.villageRepo.GetByID(ctx, id)
}

func (s *Service) GetVillagesByDocumentID(ctx context.Context, documentID uuid.UUID) ([]domain.Village, error) {
	return s.villageRepo.GetByDocumentID(ctx, documentID)
}

func (s *Service) GetVillagesByPersonID(ctx context.Context, personID uuid.UUID) ([]domain.Village, error) {
	return s.villageRepo.GetByPersonID(ctx, personID)
}

func (s *Service) CreateVillage(ctx context.Context, village domain.Village) error {
	return s.villageRepo.Create(ctx, &village)
}

// Household Methods
func (s *Service) GetHouseholds(ctx context.Context) ([]domain.Household, error) {
	return s.householdRepo.GetAll(ctx)
}

func (s *Service) GetHouseholdsByVillageID(ctx context.Context, villageID uuid.UUID) ([]domain.Household, error) {
	return s.householdRepo.GetByVillageID(ctx, villageID)
}

func (s *Service) GetHouseholdByID(ctx context.Context, id uuid.UUID) (*domain.Household, error) {
	return s.householdRepo.GetByID(ctx, id)
}

func (s *Service) CreateHousehold(ctx context.Context, household domain.Household) error {
	return s.householdRepo.Create(ctx, &household)
}

// Document Methods
func (s *Service) GetDocuments(ctx context.Context) ([]domain.Document, error) {
	return s.documentRepo.GetAll(ctx)
}

func (s *Service) GetDocumentsByVillageID(ctx context.Context, villageID uuid.UUID) ([]domain.Document, error) {
	return s.documentRepo.GetByVillageID(ctx, villageID)
}

func (s *Service) GetDocumentsByPersonID(ctx context.Context, personID uuid.UUID) ([]domain.Document, error) {
	return s.documentRepo.GetByPersonID(ctx, personID)
}

func (s *Service) GetDocumentByID(ctx context.Context, id uuid.UUID) (*domain.Document, error) {
	return s.documentRepo.GetByID(ctx, id)
}

func (s *Service) CreateDocument(ctx context.Context, document domain.Document) error {
	return s.documentRepo.Create(ctx, &document)
}

// Person Methods
func (s *Service) GetPeople(ctx context.Context) ([]domain.Person, error) {
	return s.personRepo.GetAll(ctx)
}

func (s *Service) GetPeopleByVillageID(ctx context.Context, villageID uuid.UUID) ([]domain.Person, error) {
	return s.personRepo.GetByVillageID(ctx, villageID)
}

func (s *Service) GetPeopleByHouseholdID(ctx context.Context, householdID uuid.UUID) ([]domain.Person, error) {
	return s.personRepo.GetByHouseholdID(ctx, householdID)
}

func (s *Service) GetPeopleByDocumentID(ctx context.Context, documentID uuid.UUID) ([]domain.Person, error) {
	return s.personRepo.GetByDocumentID(ctx, documentID)
}

func (s *Service) GetPersonByID(ctx context.Context, id uuid.UUID) (*domain.Person, error) {
	return s.personRepo.GetByID(ctx, id)
}

func (s *Service) CreatePerson(ctx context.Context, person domain.Person) error {
	return s.personRepo.Create(ctx, &person)
}
