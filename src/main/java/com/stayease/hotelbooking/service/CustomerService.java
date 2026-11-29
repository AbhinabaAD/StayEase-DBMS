package com.stayease.hotelbooking.service;

import com.stayease.hotelbooking.entity.Customer;
import com.stayease.hotelbooking.repository.CustomerRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    public Optional<Customer> getCustomerById(Integer id) {
        return customerRepository.findById(id);
    }

    @Transactional
    public Customer saveCustomer(Customer customer) {
        if (customerRepository.existsByEmail(customer.getEmail())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "A customer with this email already exists");
        }
        customer.setCustomerId(null);
        customer.setCreatedAt(LocalDateTime.now());
        // The Customer.PasswordHash column is NOT NULL, but this application has no
        // customer login. Store a random, unusable hash instead of a real password.
        customer.setPasswordHash(unusableHash());
        return customerRepository.saveAndFlush(customer);
    }

    @Transactional
    public Optional<Customer> updateCustomer(Integer id, Customer updatedCustomer) {
        Optional<Customer> sameEmail = customerRepository.findByEmail(updatedCustomer.getEmail());
        if (sameEmail.isPresent() && !sameEmail.get().getCustomerId().equals(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Another customer already uses this email");
        }
        return customerRepository.findById(id).map(existingCustomer -> {
            existingCustomer.setFullName(updatedCustomer.getFullName());
            existingCustomer.setEmail(updatedCustomer.getEmail());
            existingCustomer.setPhone(updatedCustomer.getPhone());
            return customerRepository.saveAndFlush(existingCustomer);
        });
    }

    @Transactional
    public void deleteCustomer(Integer id) {
        if (!customerRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found");
        }
        customerRepository.deleteById(id);
        customerRepository.flush();
    }

    public Optional<Customer> getCustomerByEmail(String email) {
        return customerRepository.findByEmail(email);
    }

    private String unusableHash() {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] bytes = digest.digest(UUID.randomUUID().toString().getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(bytes);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }
}
