	package com.marketgrid.vendor.service;
	
	import java.time.LocalDateTime;
	import java.util.List;
	
	import org.springframework.security.core.Authentication;
	import org.springframework.security.core.context.SecurityContextHolder;
	import org.springframework.stereotype.Service;
	
	import com.marketgrid.vendor.client.UserClient;
	import com.marketgrid.vendor.dto.UserResponse;
	import com.marketgrid.vendor.entity.Vendor;
	import com.marketgrid.vendor.entity.VendorStatus;
	import com.marketgrid.vendor.repository.VendorRepository;
	
	@Service
	public class VendorService {
	
		private final VendorRepository vendorRepository;
		private final UserClient userClient;
	
		public VendorService(
		        VendorRepository vendorRepository,
		        UserClient userClient) {
	
		    this.vendorRepository = vendorRepository;
		    this.userClient = userClient;
		}
	
	    private UserResponse getAuthenticatedUser() {
	        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
	        if (authentication == null || !authentication.isAuthenticated()) {
	            throw new RuntimeException("Authentication required");
	        }
	        String email = authentication.getName();
	        UserResponse user = userClient.getUserByEmail(email);
	        if (user == null) {
	            throw new RuntimeException("Authenticated user not found");
	        }
	        return user;
	    }
	
		public Vendor registerVendor(Vendor vendor) {
	        UserResponse user = getAuthenticatedUser();
	
	        // 1. Validation of required fields
	        if (vendor.getBusinessName() == null || vendor.getBusinessName().trim().isEmpty()) {
	            throw new RuntimeException("Business name is required");
	        }
	        if (vendor.getPhone() == null || vendor.getPhone().trim().isEmpty()) {
	            throw new RuntimeException("Phone number is required");
	        }
	        if (vendor.getAddress() == null || vendor.getAddress().trim().isEmpty()) {
	            throw new RuntimeException("Business address is required");
	        }
	
	        // 2. Prevent duplicate application
	        if (vendorRepository.existsByUserId(user.getId())) {
	            Vendor existing = vendorRepository.findByUserId(user.getId()).orElse(null);
	            if (existing != null) {
	                if (existing.getStatus() == VendorStatus.PENDING) {
	                    throw new RuntimeException("You already have a pending vendor application.");
	                } else if (existing.getStatus() == VendorStatus.ACTIVE) {
	                    throw new RuntimeException("You are already a registered vendor.");
	                } else if (existing.getStatus() == VendorStatus.SUSPENDED) {
	                    throw new RuntimeException("Your vendor account is currently suspended.");
	                }
	            }
	            throw new RuntimeException("Vendor application already exists for this user.");
	        }
	
	        // 3. Set backend-controlled fields
	        vendor.setUserId(user.getId());
	        vendor.setEmail(user.getEmail());
	        vendor.setStatus(VendorStatus.PENDING);
	        vendor.setCreatedAt(LocalDateTime.now());
	
	        return vendorRepository.save(vendor);
		}
		
	
	    public List<Vendor> getAllVendors() {
	        return vendorRepository.findAll();
	    }
	
	    public Vendor getVendorById(Long id) {
	
	        return vendorRepository.findById(id)
	                .orElseThrow(() ->
	                        new RuntimeException("Vendor not found"));
	    }
	
	    public Vendor updateVendor(Long id, Vendor updatedVendor) {
	
	        Vendor vendor = getVendorById(id);
	
	        vendor.setBusinessName(updatedVendor.getBusinessName());
	        vendor.setDescription(updatedVendor.getDescription());
	        vendor.setPhone(updatedVendor.getPhone());
	        vendor.setEmail(updatedVendor.getEmail());
	        vendor.setAddress(updatedVendor.getAddress());
	
	        return vendorRepository.save(vendor);
	    }
	
	    public void deleteVendor(Long id) {
	
	        Vendor vendor = getVendorById(id);
	
	        vendorRepository.delete(vendor);
	    }
	
	    public Vendor activateVendor(Long id) {
	
	        Vendor vendor = getVendorById(id);
	
	        vendor.setStatus(VendorStatus.ACTIVE);
	
	        Vendor savedVendor = vendorRepository.save(vendor);
	
	        // Automatically transition associated user role: CUSTOMER -> VENDOR
	        try {
	            userClient.updateUserRole(vendor.getUserId(), "VENDOR");
	        } catch (Exception e) {
	            System.err.println("Warning: Unable to update user role to VENDOR: " + e.getMessage());
	        }
	
	        return savedVendor;
	    }
	
	    public Vendor suspendVendor(Long id) {
	
	        Vendor vendor = getVendorById(id);
	
	        vendor.setStatus(VendorStatus.SUSPENDED);
	
	        return vendorRepository.save(vendor);
	    }
	    
	    public Vendor getVendorByUserId(Long userId) {
	
	        return vendorRepository.findByUserId(userId)
	                .orElseThrow(() -> new RuntimeException("Vendor not found"));
	    }
	    
	    
	}