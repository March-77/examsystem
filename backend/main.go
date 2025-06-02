package main

import (
	"backend/config"
	"backend/router"
	"github.com/gin-gonic/gin"
)

func main() {
	config.InitDB()
	r := gin.Default()
	router.RegisterRoutes(r)
	r.Run(":8080")
}
