package service

import (
	"context"
	"genealogy/internal/domain"
	"genealogy/internal/port"
	"github.com/google/uuid"
)

type Service struct {
	villageRepo        port.VillageRepository
	householdRepo      port.HouseholdRepository
	documentRepo       port.DocumentRepository
	personRepo         port.PersonRepository
	documentTypeRepo   port.DocumentTypeRepository
}

func NewService(v port.VillageRepository, h port.HouseholdRepository, d port.DocumentRepository, p port.PersonRepository, dt port.DocumentTypeRepository) *Service {
	return &Service{
		villageRepo:      v,
		householdRepo:    h,
		documentRepo:     d,
		personRepo:       p,
		documentTypeRepo: dt,
	}
}

// Village Methods
func (s *Service) GetVillages(ctx context.Context) ([]domain.Village, error) {
	return s.villageRepo.GetAll(ctx)
}

func (s *Service) GetVillagesFiltered(ctx context.Context, filter domain.VillageFilter, sort domain.SortOptions) ([]domain.Village, error) {
	return s.villageRepo.GetAllFiltered(ctx, filter, sort)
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

func (s *Service) SearchVillages(ctx context.Context, query string, limit int) ([]domain.Village, error) {
	return s.villageRepo.SearchVillages(ctx, query, limit)
}

func (s *Service) CreateVillage(ctx context.Context, village domain.Village) error {
	return s.villageRepo.Create(ctx, &village)
}

func (s *Service) UpdateVillage(ctx context.Context, village domain.Village) error {
	return s.villageRepo.Update(ctx, &village)
}

func (s *Service) DeleteVillage(ctx context.Context, id uuid.UUID) error {
	return s.villageRepo.Delete(ctx, id)
}

// Household Methods
func (s *Service) GetHouseholds(ctx context.Context) ([]domain.Household, error) {
	return s.householdRepo.GetAll(ctx)
}

func (s *Service) GetHouseholdsFiltered(ctx context.Context, filter domain.HouseholdFilter, sort domain.SortOptions) ([]domain.Household, error) {
	return s.householdRepo.GetAllFiltered(ctx, filter, sort)
}

func (s *Service) GetHouseholdsByVillageID(ctx context.Context, villageID uuid.UUID) ([]domain.Household, error) {
	return s.householdRepo.GetByVillageID(ctx, villageID)
}

func (s *Service) GetHouseholdByID(ctx context.Context, id uuid.UUID) (*domain.Household, error) {
	return s.householdRepo.GetByID(ctx, id)
}

func (s *Service) CreateHousehold(ctx context.Context, household domain.Household) error {
	// Validate that village exists
	_, err := s.villageRepo.GetByID(ctx, household.VillageID)
	if err != nil {
		return err
	}
	return s.householdRepo.Create(ctx, &household)
}

func (s *Service) UpdateHousehold(ctx context.Context, household domain.Household) error {
	// Validate that village exists
	_, err := s.villageRepo.GetByID(ctx, household.VillageID)
	if err != nil {
		return err
	}
	return s.householdRepo.Update(ctx, &household)
}

func (s *Service) DeleteHousehold(ctx context.Context, id uuid.UUID) error {
	return s.householdRepo.Delete(ctx, id)
}

// Document Methods
func (s *Service) GetDocuments(ctx context.Context) ([]domain.Document, error) {
	return s.documentRepo.GetAll(ctx)
}

func (s *Service) GetDocumentsFiltered(ctx context.Context, filter domain.DocumentFilter, sort domain.SortOptions) ([]domain.Document, error) {
	return s.documentRepo.GetAllFiltered(ctx, filter, sort)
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

func (s *Service) UpdateDocument(ctx context.Context, document domain.Document) error {
	return s.documentRepo.Update(ctx, &document)
}

func (s *Service) DeleteDocument(ctx context.Context, id uuid.UUID) error {
	return s.documentRepo.Delete(ctx, id)
}

// Person Methods
func (s *Service) GetPeople(ctx context.Context) ([]domain.Person, error) {
	return s.personRepo.GetAll(ctx)
}

func (s *Service) GetPeoplePaginated(ctx context.Context, limit, offset int) ([]domain.Person, int, error) {
	return s.personRepo.GetAllPaginated(ctx, limit, offset)
}

func (s *Service) GetPeopleFiltered(ctx context.Context, filter domain.PersonFilter, sort domain.SortOptions) ([]domain.Person, error) {
	return s.personRepo.GetAllFiltered(ctx, filter, sort)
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
	// Validate mother_id if provided
	if person.MotherID != nil {
		_, err := s.personRepo.GetByID(ctx, *person.MotherID)
		if err != nil {
			return err
		}
	}
	// Validate father_id if provided
	if person.FatherID != nil {
		_, err := s.personRepo.GetByID(ctx, *person.FatherID)
		if err != nil {
			return err
		}
	}
	return s.personRepo.Create(ctx, &person)
}

func (s *Service) UpdatePerson(ctx context.Context, person domain.Person) error {
	// Validate mother_id if provided
	if person.MotherID != nil {
		_, err := s.personRepo.GetByID(ctx, *person.MotherID)
		if err != nil {
			return err
		}
	}
	// Validate father_id if provided
	if person.FatherID != nil {
		_, err := s.personRepo.GetByID(ctx, *person.FatherID)
		if err != nil {
			return err
		}
	}
	return s.personRepo.Update(ctx, &person)
}

func (s *Service) DeletePerson(ctx context.Context, id uuid.UUID) error {
	return s.personRepo.Delete(ctx, id)
}

// Document Type Methods
func (s *Service) GetDocumentTypes(ctx context.Context) ([]domain.DocumentType, error) {
	return s.documentTypeRepo.GetAll(ctx)
}
