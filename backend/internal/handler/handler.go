package handler

import (
	"genealogy/internal/domain"
	"genealogy/internal/service"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type Handler struct {
	svc         *service.Service
	importSvc   *service.ImportService
}

func NewHandler(svc *service.Service, importSvc *service.ImportService) *Handler {
	return &Handler{
		svc:       svc,
		importSvc: importSvc,
	}
}

func (h *Handler) GetVillages(c *gin.Context) {
	// Check if filter/sort parameters are provided
	name := c.Query("name")
	hasCoordsStr := c.Query("has_coordinates")
	sortBy := c.Query("sort_by")
	sortOrder := c.Query("sort_order")

	if name != "" || hasCoordsStr != "" || sortBy != "" || sortOrder != "" {
		// Use filtered endpoint
		filter := domain.VillageFilter{}
		if name != "" {
			filter.Name = &name
		}
		if hasCoordsStr != "" {
			hasCoords := hasCoordsStr == "true"
			filter.HasCoordinates = &hasCoords
		}

		sort := domain.SortOptions{
			Field: sortBy,
			Order: strings.ToLower(sortOrder),
		}

		villages, err := h.svc.GetVillagesFiltered(c.Request.Context(), filter, sort)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusOK, villages)
		return
	}

	// Default: return all villages
	villages, err := h.svc.GetVillages(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, villages)
}

func (h *Handler) SearchVillages(c *gin.Context) {
	query := c.Query("q")
	if query == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Query parameter 'q' is required"})
		return
	}
	
	limit := 10
	if limitStr := c.Query("limit"); limitStr != "" {
		if parsedLimit, err := strconv.Atoi(limitStr); err == nil && parsedLimit > 0 {
			limit = parsedLimit
		}
	}
	
	villages, err := h.svc.SearchVillages(c.Request.Context(), query, limit)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, villages)
}

func (h *Handler) GetVillageByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
		return
	}
	village, err := h.svc.GetVillageByID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, village)
}

func (h *Handler) GetVillageDocuments(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
		return
	}
	docs, err := h.svc.GetDocumentsByVillageID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, docs)
}

func (h *Handler) GetVillageHouseholds(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
		return
	}
	households, err := h.svc.GetHouseholdsByVillageID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, households)
}

func (h *Handler) GetVillagePeople(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
		return
	}
	people, err := h.svc.GetPeopleByVillageID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, people)
}

func (h *Handler) CreateVillage(c *gin.Context) {
	var input domain.Village
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := h.svc.CreateVillage(c.Request.Context(), input); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, input)
}

func (h *Handler) UpdateVillage(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
		return
	}
	var input domain.Village
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	input.ID = id
	if err := h.svc.UpdateVillage(c.Request.Context(), input); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, input)
}

func (h *Handler) DeleteVillage(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
		return
	}
	if err := h.svc.DeleteVillage(c.Request.Context(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusNoContent, nil)
}

// Household Handlers

func (h *Handler) GetHouseholds(c *gin.Context) {
	// Check if filter/sort parameters are provided
	number := c.Query("number")
	villageIDStr := c.Query("village_id")
	sortBy := c.Query("sort_by")
	sortOrder := c.Query("sort_order")

	if number != "" || villageIDStr != "" || sortBy != "" || sortOrder != "" {
		// Use filtered endpoint
		filter := domain.HouseholdFilter{}
		if number != "" {
			filter.Number = &number
		}
		if villageIDStr != "" {
			if villageID, err := uuid.Parse(villageIDStr); err == nil {
				filter.VillageID = &villageID
			}
		}

		sort := domain.SortOptions{
			Field: sortBy,
			Order: strings.ToLower(sortOrder),
		}

		households, err := h.svc.GetHouseholdsFiltered(c.Request.Context(), filter, sort)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusOK, households)
		return
	}

	// Default: return all households
	households, err := h.svc.GetHouseholds(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, households)
}

func (h *Handler) GetHouseholdByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
		return
	}
	household, err := h.svc.GetHouseholdByID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, household)
}

func (h *Handler) GetHouseholdPeople(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
		return
	}
	people, err := h.svc.GetPeopleByHouseholdID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, people)
}

func (h *Handler) CreateHousehold(c *gin.Context) {
	var input domain.Household
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if input.VillageID == (uuid.UUID{}) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "village_id is required"})
		return
	}
	if err := h.svc.CreateHousehold(c.Request.Context(), input); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, input)
}

func (h *Handler) UpdateHousehold(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
		return
	}
	var input domain.Household
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if input.VillageID == (uuid.UUID{}) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "village_id is required"})
		return
	}
	input.ID = id
	if err := h.svc.UpdateHousehold(c.Request.Context(), input); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, input)
}

func (h *Handler) DeleteHousehold(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
		return
	}
	if err := h.svc.DeleteHousehold(c.Request.Context(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusNoContent, nil)
}

// Document Handlers

func (h *Handler) GetDocuments(c *gin.Context) {
	// Check if filter/sort parameters are provided
	title := c.Query("title")
	docType := c.Query("type")
	dateFromStr := c.Query("date_from")
	dateToStr := c.Query("date_to")
	sortBy := c.Query("sort_by")
	sortOrder := c.Query("sort_order")

	if title != "" || docType != "" || dateFromStr != "" || dateToStr != "" || sortBy != "" || sortOrder != "" {
		// Use filtered endpoint
		filter := domain.DocumentFilter{}
		if title != "" {
			filter.Title = &title
		}
		if docType != "" {
			filter.Type = &docType
		}
		if dateFromStr != "" {
			if dateFrom, err := time.Parse("2006-01-02", dateFromStr); err == nil {
				filter.DateFrom = &dateFrom
			}
		}
		if dateToStr != "" {
			if dateTo, err := time.Parse("2006-01-02", dateToStr); err == nil {
				filter.DateTo = &dateTo
			}
		}

		sort := domain.SortOptions{
			Field: sortBy,
			Order: strings.ToLower(sortOrder),
		}

		docs, err := h.svc.GetDocumentsFiltered(c.Request.Context(), filter, sort)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusOK, docs)
		return
	}

	// Default: return all documents
	docs, err := h.svc.GetDocuments(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, docs)
}

func (h *Handler) GetDocumentByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
		return
	}
	doc, err := h.svc.GetDocumentByID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, doc)
}

func (h *Handler) GetDocumentVillages(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
		return
	}
	villages, err := h.svc.GetVillagesByDocumentID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, villages)
}

func (h *Handler) GetDocumentTypes(c *gin.Context) {
	types, err := h.svc.GetDocumentTypes(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, types)
}

func (h *Handler) GetDocumentPeople(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
		return
	}
	people, err := h.svc.GetPeopleByDocumentID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, people)
}

func (h *Handler) CreateDocument(c *gin.Context) {
	var input domain.Document
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := h.svc.CreateDocument(c.Request.Context(), input); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, input)
}

func (h *Handler) UpdateDocument(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
		return
	}
	var input domain.Document
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	input.ID = id
	if err := h.svc.UpdateDocument(c.Request.Context(), input); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, input)
}

func (h *Handler) DeleteDocument(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
		return
	}
	if err := h.svc.DeleteDocument(c.Request.Context(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusNoContent, nil)
}

// Person Handlers

func (h *Handler) GetPeople(c *gin.Context) {
	// Check if filter/sort parameters are provided
	firstName := c.Query("first_name")
	lastName := c.Query("last_name")
	gender := c.Query("gender")
	birthYearFromStr := c.Query("birth_year_from")
	birthYearToStr := c.Query("birth_year_to")
	sortBy := c.Query("sort_by")
	sortOrder := c.Query("sort_order")

	// If filters/sort are provided, use filtered endpoint
	if firstName != "" || lastName != "" || gender != "" || birthYearFromStr != "" || birthYearToStr != "" || sortBy != "" || sortOrder != "" {
		filter := domain.PersonFilter{}
		if firstName != "" {
			filter.FirstName = &firstName
		}
		if lastName != "" {
			filter.LastName = &lastName
		}
		if gender != "" {
			filter.Gender = &gender
		}
		if birthYearFromStr != "" {
			if birthYearFrom, err := strconv.Atoi(birthYearFromStr); err == nil {
				filter.BirthYearFrom = &birthYearFrom
			}
		}
		if birthYearToStr != "" {
			if birthYearTo, err := strconv.Atoi(birthYearToStr); err == nil {
				filter.BirthYearTo = &birthYearTo
			}
		}

		sort := domain.SortOptions{
			Field: sortBy,
			Order: strings.ToLower(sortOrder),
		}

		people, err := h.svc.GetPeopleFiltered(c.Request.Context(), filter, sort)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusOK, people)
		return
	}

	// Check if pagination parameters are provided
	pageStr := c.Query("page")
	pageSizeStr := c.Query("page_size")
	
	if pageStr != "" || pageSizeStr != "" {
		// Use paginated endpoint
		page := 1
		pageSize := 20
		
		if pageStr != "" {
			if parsedPage, err := strconv.Atoi(pageStr); err == nil && parsedPage > 0 {
				page = parsedPage
			}
		}
		
		if pageSizeStr != "" {
			if parsedPageSize, err := strconv.Atoi(pageSizeStr); err == nil && parsedPageSize > 0 && parsedPageSize <= 100 {
				pageSize = parsedPageSize
			}
		}
		
		offset := (page - 1) * pageSize
		people, total, err := h.svc.GetPeoplePaginated(c.Request.Context(), pageSize, offset)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		
		totalPages := (total + pageSize - 1) / pageSize
		c.JSON(http.StatusOK, gin.H{
			"data": people,
			"total": total,
			"page": page,
			"page_size": pageSize,
			"total_pages": totalPages,
		})
		return
	}
	
	// Default: return all people (backward compatibility)
	people, err := h.svc.GetPeople(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, people)
}

func (h *Handler) GetPersonByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
		return
	}
	person, err := h.svc.GetPersonByID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, person)
}

func (h *Handler) GetPersonVillages(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
		return
	}
	villages, err := h.svc.GetVillagesByPersonID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, villages)
}

func (h *Handler) GetPersonDocuments(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
		return
	}
	docs, err := h.svc.GetDocumentsByPersonID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, docs)
}

func (h *Handler) CreatePerson(c *gin.Context) {
	var input domain.Person
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := h.svc.CreatePerson(c.Request.Context(), input); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, input)
}

func (h *Handler) UpdatePerson(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
		return
	}
	var input domain.Person
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	input.ID = id
	if err := h.svc.UpdatePerson(c.Request.Context(), input); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, input)
}

func (h *Handler) DeletePerson(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
		return
	}
	if err := h.svc.DeletePerson(c.Request.Context(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusNoContent, nil)
}

func (h *Handler) ImportVillages(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "File is required"})
		return
	}

	f, err := file.Open()
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Failed to open file"})
		return
	}
	defer f.Close()

	result, err := h.importSvc.ImportVillages(c.Request.Context(), f)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, result)
}

func (h *Handler) ImportDocuments(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "File is required"})
		return
	}

	f, err := file.Open()
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Failed to open file"})
		return
	}
	defer f.Close()

	result, err := h.importSvc.ImportDocuments(c.Request.Context(), f)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, result)
}

func (h *Handler) ImportHouseholds(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "File is required"})
		return
	}

	f, err := file.Open()
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Failed to open file"})
		return
	}
	defer f.Close()

	result, err := h.importSvc.ImportHouseholds(c.Request.Context(), f)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, result)
}

func (h *Handler) ImportPeople(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "File is required"})
		return
	}

	f, err := file.Open()
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Failed to open file"})
		return
	}
	defer f.Close()

	result, err := h.importSvc.ImportPeople(c.Request.Context(), f)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, result)
}

func (h *Handler) RegisterRoutes(router *gin.Engine) {
		api := router.Group("/api")
	{
		api.GET("/villages", h.GetVillages)
		api.GET("/villages/search", h.SearchVillages)
		api.POST("/villages", h.CreateVillage)
		api.POST("/villages/import", h.ImportVillages)
		api.GET("/villages/:id", h.GetVillageByID)
		api.PUT("/villages/:id", h.UpdateVillage)
		api.DELETE("/villages/:id", h.DeleteVillage)
		api.GET("/villages/:id/documents", h.GetVillageDocuments)
		api.GET("/villages/:id/households", h.GetVillageHouseholds)
		api.GET("/villages/:id/people", h.GetVillagePeople)

		api.GET("/households", h.GetHouseholds)
		api.POST("/households", h.CreateHousehold)
		api.POST("/households/import", h.ImportHouseholds)
		api.GET("/households/:id", h.GetHouseholdByID)
		api.PUT("/households/:id", h.UpdateHousehold)
		api.DELETE("/households/:id", h.DeleteHousehold)
		api.GET("/households/:id/people", h.GetHouseholdPeople)

		api.GET("/documents", h.GetDocuments)
		api.POST("/documents", h.CreateDocument)
		api.POST("/documents/import", h.ImportDocuments)
		api.GET("/documents/:id", h.GetDocumentByID)
		api.PUT("/documents/:id", h.UpdateDocument)
		api.DELETE("/documents/:id", h.DeleteDocument)
		api.GET("/documents/:id/villages", h.GetDocumentVillages)
		api.GET("/documents/:id/people", h.GetDocumentPeople)
		api.GET("/document-types", h.GetDocumentTypes)

		api.GET("/people", h.GetPeople)
		api.POST("/people", h.CreatePerson)
		api.POST("/people/import", h.ImportPeople)
		api.GET("/people/:id", h.GetPersonByID)
		api.PUT("/people/:id", h.UpdatePerson)
		api.DELETE("/people/:id", h.DeletePerson)
		api.GET("/people/:id/villages", h.GetPersonVillages)
		api.GET("/people/:id/documents", h.GetPersonDocuments)
	}
}
