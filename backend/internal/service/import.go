package service

import (
	"context"
	"encoding/csv"
	"fmt"
	"io"
	"strconv"
	"strings"
	"time"

	"genealogy/internal/domain"
	"genealogy/internal/port"
	"github.com/google/uuid"
)

type ImportResult struct {
	Imported int      `json:"imported"`
	Failed   int      `json:"failed"`
	Errors   []string `json:"errors"`
}

type ImportService struct {
	villageRepo   port.VillageRepository
	householdRepo port.HouseholdRepository
	documentRepo  port.DocumentRepository
	personRepo    port.PersonRepository
}

func NewImportService(v port.VillageRepository, h port.HouseholdRepository, d port.DocumentRepository, p port.PersonRepository) *ImportService {
	return &ImportService{
		villageRepo:   v,
		householdRepo: h,
		documentRepo:  d,
		personRepo:    p,
	}
}

func (s *ImportService) ImportVillages(ctx context.Context, reader io.Reader) (*ImportResult, error) {
	csvReader := csv.NewReader(reader)
	csvReader.Comma = ','
	csvReader.Comment = '#'
	csvReader.TrimLeadingSpace = true

	// Read header
	header, err := csvReader.Read()
	if err != nil {
		return nil, fmt.Errorf("failed to read CSV header: %w", err)
	}

	// Map column names to indices (case-insensitive)
	columnMap := make(map[string]int)
	for i, col := range header {
		columnMap[strings.ToLower(strings.TrimSpace(col))] = i
	}

	result := &ImportResult{
		Errors: []string{},
	}

	rowNum := 1
	for {
		rowNum++
		record, err := csvReader.Read()
		if err == io.EOF {
			break
		}
		if err != nil {
			result.Failed++
			result.Errors = append(result.Errors, fmt.Sprintf("Row %d: %v", rowNum, err))
			continue
		}

		village := domain.Village{}
		hasError := false

		// Parse name (required)
		if nameIdx, ok := columnMap["name"]; ok && nameIdx < len(record) {
			village.Name = strings.TrimSpace(record[nameIdx])
			if village.Name == "" {
				result.Failed++
				result.Errors = append(result.Errors, fmt.Sprintf("Row %d: name is required", rowNum))
				hasError = true
			}
		} else {
			result.Failed++
			result.Errors = append(result.Errors, fmt.Sprintf("Row %d: name column not found", rowNum))
			hasError = true
		}

		// Parse latitude (optional)
		if latIdx, ok := columnMap["latitude"]; ok && latIdx < len(record) && strings.TrimSpace(record[latIdx]) != "" {
			if lat, err := strconv.ParseFloat(strings.TrimSpace(record[latIdx]), 64); err == nil {
				village.Latitude = &lat
			}
		}

		// Parse longitude (optional)
		if lngIdx, ok := columnMap["longitude"]; ok && lngIdx < len(record) && strings.TrimSpace(record[lngIdx]) != "" {
			if lng, err := strconv.ParseFloat(strings.TrimSpace(record[lngIdx]), 64); err == nil {
				village.Longitude = &lng
			}
		}

		if !hasError {
			if err := s.villageRepo.Create(ctx, &village); err != nil {
				result.Failed++
				result.Errors = append(result.Errors, fmt.Sprintf("Row %d: %v", rowNum, err))
			} else {
				result.Imported++
			}
		}
	}

	return result, nil
}

func (s *ImportService) ImportDocuments(ctx context.Context, reader io.Reader) (*ImportResult, error) {
	csvReader := csv.NewReader(reader)
	csvReader.Comma = ','
	csvReader.Comment = '#'
	csvReader.TrimLeadingSpace = true

	header, err := csvReader.Read()
	if err != nil {
		return nil, fmt.Errorf("failed to read CSV header: %w", err)
	}

	columnMap := make(map[string]int)
	for i, col := range header {
		columnMap[strings.ToLower(strings.TrimSpace(col))] = i
	}

	result := &ImportResult{
		Errors: []string{},
	}

	rowNum := 1
	for {
		rowNum++
		record, err := csvReader.Read()
		if err == io.EOF {
			break
		}
		if err != nil {
			result.Failed++
			result.Errors = append(result.Errors, fmt.Sprintf("Row %d: %v", rowNum, err))
			continue
		}

		doc := domain.Document{}
		hasError := false

		// Parse title (required)
		if titleIdx, ok := columnMap["title"]; ok && titleIdx < len(record) {
			doc.Title = strings.TrimSpace(record[titleIdx])
			if doc.Title == "" {
				result.Failed++
				result.Errors = append(result.Errors, fmt.Sprintf("Row %d: title is required", rowNum))
				hasError = true
			}
		} else {
			result.Failed++
			result.Errors = append(result.Errors, fmt.Sprintf("Row %d: title column not found", rowNum))
			hasError = true
		}

		// Parse type (required)
		if typeIdx, ok := columnMap["type"]; ok && typeIdx < len(record) {
			doc.Type = strings.TrimSpace(record[typeIdx])
			if doc.Type == "" {
				result.Failed++
				result.Errors = append(result.Errors, fmt.Sprintf("Row %d: type is required", rowNum))
				hasError = true
			}
		} else {
			result.Failed++
			result.Errors = append(result.Errors, fmt.Sprintf("Row %d: type column not found", rowNum))
			hasError = true
		}

		// Parse description (optional)
		if descIdx, ok := columnMap["description"]; ok && descIdx < len(record) && strings.TrimSpace(record[descIdx]) != "" {
			desc := strings.TrimSpace(record[descIdx])
			doc.Description = &desc
		}

		// Parse date (optional)
		if dateIdx, ok := columnMap["date"]; ok && dateIdx < len(record) && strings.TrimSpace(record[dateIdx]) != "" {
			if date, err := time.Parse("2006-01-02", strings.TrimSpace(record[dateIdx])); err == nil {
				doc.Date = &date
			}
		}

		if !hasError {
			if err := s.documentRepo.Create(ctx, &doc); err != nil {
				result.Failed++
				result.Errors = append(result.Errors, fmt.Sprintf("Row %d: %v", rowNum, err))
			} else {
				result.Imported++
			}
		}
	}

	return result, nil
}

func (s *ImportService) ImportHouseholds(ctx context.Context, reader io.Reader) (*ImportResult, error) {
	csvReader := csv.NewReader(reader)
	csvReader.Comma = ','
	csvReader.Comment = '#'
	csvReader.TrimLeadingSpace = true

	header, err := csvReader.Read()
	if err != nil {
		return nil, fmt.Errorf("failed to read CSV header: %w", err)
	}

	columnMap := make(map[string]int)
	for i, col := range header {
		columnMap[strings.ToLower(strings.TrimSpace(col))] = i
	}

	result := &ImportResult{
		Errors: []string{},
	}

	rowNum := 1
	for {
		rowNum++
		record, err := csvReader.Read()
		if err == io.EOF {
			break
		}
		if err != nil {
			result.Failed++
			result.Errors = append(result.Errors, fmt.Sprintf("Row %d: %v", rowNum, err))
			continue
		}

		household := domain.Household{}
		hasError := false

		// Parse number (required)
		if numIdx, ok := columnMap["number"]; ok && numIdx < len(record) {
			household.Number = strings.TrimSpace(record[numIdx])
			if household.Number == "" {
				result.Failed++
				result.Errors = append(result.Errors, fmt.Sprintf("Row %d: number is required", rowNum))
				hasError = true
			}
		} else {
			result.Failed++
			result.Errors = append(result.Errors, fmt.Sprintf("Row %d: number column not found", rowNum))
			hasError = true
		}

		// Parse village_id or village_name
		var villageID uuid.UUID
		if villageIDIdx, ok := columnMap["village_id"]; ok && villageIDIdx < len(record) && strings.TrimSpace(record[villageIDIdx]) != "" {
			if id, err := uuid.Parse(strings.TrimSpace(record[villageIDIdx])); err == nil {
				villageID = id
			} else {
				result.Failed++
				result.Errors = append(result.Errors, fmt.Sprintf("Row %d: invalid village_id format", rowNum))
				hasError = true
			}
		} else if villageNameIdx, ok := columnMap["village_name"]; ok && villageNameIdx < len(record) && strings.TrimSpace(record[villageNameIdx]) != "" {
			// Lookup village by name
			villages, err := s.villageRepo.GetAll(ctx)
			if err == nil {
				villageName := strings.TrimSpace(record[villageNameIdx])
				found := false
				for _, v := range villages {
					if strings.EqualFold(v.Name, villageName) {
						villageID = v.ID
						found = true
						break
					}
				}
				if !found {
					result.Failed++
					result.Errors = append(result.Errors, fmt.Sprintf("Row %d: village '%s' not found", rowNum, villageName))
					hasError = true
				}
			}
		} else {
			result.Failed++
			result.Errors = append(result.Errors, fmt.Sprintf("Row %d: village_id or village_name is required", rowNum))
			hasError = true
		}

		if !hasError {
			household.VillageID = villageID
			// Validate village exists
			if _, err := s.villageRepo.GetByID(ctx, villageID); err != nil {
				result.Failed++
				result.Errors = append(result.Errors, fmt.Sprintf("Row %d: village not found", rowNum))
			} else if err := s.householdRepo.Create(ctx, &household); err != nil {
				result.Failed++
				result.Errors = append(result.Errors, fmt.Sprintf("Row %d: %v", rowNum, err))
			} else {
				result.Imported++
			}
		}
	}

	return result, nil
}

func (s *ImportService) ImportPeople(ctx context.Context, reader io.Reader) (*ImportResult, error) {
	csvReader := csv.NewReader(reader)
	csvReader.Comma = ','
	csvReader.Comment = '#'
	csvReader.TrimLeadingSpace = true

	header, err := csvReader.Read()
	if err != nil {
		return nil, fmt.Errorf("failed to read CSV header: %w", err)
	}

	columnMap := make(map[string]int)
	for i, col := range header {
		columnMap[strings.ToLower(strings.TrimSpace(col))] = i
	}

	result := &ImportResult{
		Errors: []string{},
	}

	rowNum := 1
	for {
		rowNum++
		record, err := csvReader.Read()
		if err == io.EOF {
			break
		}
		if err != nil {
			result.Failed++
			result.Errors = append(result.Errors, fmt.Sprintf("Row %d: %v", rowNum, err))
			continue
		}

		person := domain.Person{}
		hasError := false

		// Parse first_name (required)
		if firstNameIdx, ok := columnMap["first_name"]; ok && firstNameIdx < len(record) {
			person.FirstName = strings.TrimSpace(record[firstNameIdx])
			if person.FirstName == "" {
				result.Failed++
				result.Errors = append(result.Errors, fmt.Sprintf("Row %d: first_name is required", rowNum))
				hasError = true
			}
		} else {
			result.Failed++
			result.Errors = append(result.Errors, fmt.Sprintf("Row %d: first_name column not found", rowNum))
			hasError = true
		}

		// Parse last_name (required)
		if lastNameIdx, ok := columnMap["last_name"]; ok && lastNameIdx < len(record) {
			person.LastName = strings.TrimSpace(record[lastNameIdx])
			if person.LastName == "" {
				result.Failed++
				result.Errors = append(result.Errors, fmt.Sprintf("Row %d: last_name is required", rowNum))
				hasError = true
			}
		} else {
			result.Failed++
			result.Errors = append(result.Errors, fmt.Sprintf("Row %d: last_name column not found", rowNum))
			hasError = true
		}

		// Parse middle_name (optional)
		if middleNameIdx, ok := columnMap["middle_name"]; ok && middleNameIdx < len(record) && strings.TrimSpace(record[middleNameIdx]) != "" {
			person.MiddleName = strings.TrimSpace(record[middleNameIdx])
		}

		// Parse birth_year (optional)
		if birthYearIdx, ok := columnMap["birth_year"]; ok && birthYearIdx < len(record) && strings.TrimSpace(record[birthYearIdx]) != "" {
			if year, err := strconv.Atoi(strings.TrimSpace(record[birthYearIdx])); err == nil {
				person.BirthYear = year
			}
		}

		// Parse gender (optional)
		if genderIdx, ok := columnMap["gender"]; ok && genderIdx < len(record) && strings.TrimSpace(record[genderIdx]) != "" {
			gender := strings.ToLower(strings.TrimSpace(record[genderIdx]))
			if gender == "male" || gender == "female" || gender == "м" || gender == "ж" {
				if gender == "м" {
					gender = "male"
				} else if gender == "ж" {
					gender = "female"
				}
				person.Gender = gender
			}
		}

		// Parse mother_id (optional)
		if motherIDIdx, ok := columnMap["mother_id"]; ok && motherIDIdx < len(record) && strings.TrimSpace(record[motherIDIdx]) != "" {
			if id, err := uuid.Parse(strings.TrimSpace(record[motherIDIdx])); err == nil {
				person.MotherID = &id
			}
		}

		// Parse father_id (optional)
		if fatherIDIdx, ok := columnMap["father_id"]; ok && fatherIDIdx < len(record) && strings.TrimSpace(record[fatherIDIdx]) != "" {
			if id, err := uuid.Parse(strings.TrimSpace(record[fatherIDIdx])); err == nil {
				person.FatherID = &id
			}
		}

		if !hasError {
			// Validate mother_id if provided
			if person.MotherID != nil {
				if _, err := s.personRepo.GetByID(ctx, *person.MotherID); err != nil {
					result.Failed++
					result.Errors = append(result.Errors, fmt.Sprintf("Row %d: mother not found", rowNum))
					continue
				}
			}

			// Validate father_id if provided
			if person.FatherID != nil {
				if _, err := s.personRepo.GetByID(ctx, *person.FatherID); err != nil {
					result.Failed++
					result.Errors = append(result.Errors, fmt.Sprintf("Row %d: father not found", rowNum))
					continue
				}
			}

			if err := s.personRepo.Create(ctx, &person); err != nil {
				result.Failed++
				result.Errors = append(result.Errors, fmt.Sprintf("Row %d: %v", rowNum, err))
			} else {
				result.Imported++
			}
		}
	}

	return result, nil
}

