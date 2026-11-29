package com.marketgrid.vendor.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.marketgrid.vendor.entity.Vendor;
import com.marketgrid.vendor.service.VendorService;

@RestController
@RequestMapping("/api/vendors")
public class VendorController {

    private final VendorService vendorService;

    public VendorController(VendorService vendorService) {
        this.vendorService = vendorService;
    }

    @PostMapping("/register")
    public ResponseEntity<Vendor> registerVendor(
            @RequestBody Vendor vendor) {

        Vendor savedVendor = vendorService.registerVendor(vendor);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(savedVendor);
    }

    @GetMapping
    public ResponseEntity<List<Vendor>> getAllVendors() {

        return ResponseEntity.ok(
                vendorService.getAllVendors()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<Vendor> getVendorById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                vendorService.getVendorById(id)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<Vendor> updateVendor(
            @PathVariable Long id,
            @RequestBody Vendor vendor) {

        return ResponseEntity.ok(
                vendorService.updateVendor(id, vendor)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteVendor(
            @PathVariable Long id) {

        vendorService.deleteVendor(id);

        return ResponseEntity.ok(
                "Vendor deleted successfully"
        );
    }

    @PutMapping("/{id}/activate")
    public ResponseEntity<Vendor> activateVendor(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                vendorService.activateVendor(id)
        );
    }

    @PutMapping("/{id}/suspend")
    public ResponseEntity<Vendor> suspendVendor(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                vendorService.suspendVendor(id)
        );
    }
    
    @GetMapping("/by-user/{userId}")
    public ResponseEntity<Vendor> getVendorByUserId(
            @PathVariable Long userId) {

        return ResponseEntity.ok(
                vendorService.getVendorByUserId(userId)
        );
    }
    
}