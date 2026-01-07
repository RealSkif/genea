App:
* frontend
    - choose most relevant tech stack
    - use most modern approaches in design
    - use russian as ui language
    - use pagination for showing data on tabs with default value of page = 20
    - on main page show map with villages (coordinates are in test data). Use JavaScript API Яндекс Карт - get doc at https://yandex.ru/maps-api/docs/js-api/common/general.html, key - '7f7b512f-22e5-4fca-a8d7-6ce9f590c679'   
* backend
   - use go language
   - use monolith architecture
   - postgres as database
   - use clean architecture
* ci\cd
    - use docekr compose to run whole app

App description:
    - rest api for backend
    - 4 domains 
        - village (has geo data to show it on map)
        - household
        - document
        - person
        use D:\project\genealogy_old\genealogy as example of entities
     - relations
        - use D:\project\genealogy_old\genealogy as example
    - abilities:
        - CRUD operations for all domains
        - tabs for villages, households, about project. 
        - search with filters by domains and their properties
        - excel or csv import for domain
    - Role model
        - add login page
        - 2 roles - user and admin
        - user can only read data, without any edition

