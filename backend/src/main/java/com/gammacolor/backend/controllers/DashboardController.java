package com.gammacolor.backend.controllers;

import com.gammacolor.backend.dto.response.DashboardResponse;
import com.gammacolor.backend.services.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/resumen")
    public ResponseEntity<DashboardResponse> obtenerResumenDashboard() {
        return ResponseEntity.ok(dashboardService.obtenerResumen());
    }
}