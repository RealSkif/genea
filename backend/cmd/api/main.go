package main

import (
	"log"
	"os"

	"genealogy/internal/handler"
	"genealogy/internal/repository"
	"genealogy/internal/service"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	// Load env
	if err := godotenv.Load("../.env"); err != nil {
		log.Println("No .env file found, using system env")
	}

	// Connect DB
	db, err := repository.NewDB()
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer db.Close()

	// Init Repos
	villageRepo := repository.NewPostgresVillageRepository(db)
	householdRepo := repository.NewPostgresHouseholdRepository(db)
	documentRepo := repository.NewPostgresDocumentRepository(db)
	personRepo := repository.NewPostgresPersonRepository(db)
	documentTypeRepo := repository.NewPostgresDocumentTypeRepository(db)

	// Init Service
	svc := service.NewService(villageRepo, householdRepo, documentRepo, personRepo, documentTypeRepo)
	importSvc := service.NewImportService(villageRepo, householdRepo, documentRepo, personRepo)

	// Init Handler
	h := handler.NewHandler(svc, importSvc)

	// Init Router
	router := gin.Default()
    // CORS Middleware
    router.Use(func(c *gin.Context) {
        c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
        c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
        c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
        c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")

        if c.Request.Method == "OPTIONS" {
            c.AbortWithStatus(204)
            return
        }
        c.Next()
    })

	h.RegisterRoutes(router)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server starting on port %s", port)
	if err := router.Run(":" + port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
