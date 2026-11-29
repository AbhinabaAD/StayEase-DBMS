package com.stayease.hotelbooking.service;

import com.stayease.hotelbooking.entity.Employee;
import com.stayease.hotelbooking.entity.HotelBranch;
import com.stayease.hotelbooking.repository.EmployeeRepository;
import com.stayease.hotelbooking.repository.HotelBranchRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final HotelBranchRepository branchRepository;

    public EmployeeService(EmployeeRepository employeeRepository,
                           HotelBranchRepository branchRepository) {
        this.employeeRepository = employeeRepository;
        this.branchRepository = branchRepository;
    }

    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    public Optional<Employee> getEmployeeById(Integer id) {
        return employeeRepository.findById(id);
    }

    public List<Employee> getEmployeesByBranch(Integer branchId) {
        return employeeRepository.findByBranch_BranchId(branchId);
    }

    public List<Employee> getEmployeesByDesignation(String designation) {
        return employeeRepository.findByDesignationIgnoreCase(designation);
    }

    public Optional<Employee> getEmployeeByEmail(String email) {
        return employeeRepository.findByEmail(email);
    }

    @Transactional
    public Employee saveEmployee(Employee employee) {
        if (employeeRepository.findByEmail(employee.getEmail()).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "An employee with this email already exists");
        }
        employee.setEmployeeId(null);
        employee.setBranch(resolveBranch(employee));
        return employeeRepository.saveAndFlush(employee);
    }

    @Transactional
    public Employee updateEmployee(Integer id, Employee updated) {
        Employee existing = employeeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Employee not found"));
        Optional<Employee> sameEmail = employeeRepository.findByEmail(updated.getEmail());
        if (sameEmail.isPresent() && !sameEmail.get().getEmployeeId().equals(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Another employee already uses this email");
        }
        existing.setBranch(resolveBranch(updated));
        existing.setFullName(updated.getFullName());
        existing.setEmail(updated.getEmail());
        existing.setPhone(updated.getPhone());
        existing.setDesignation(updated.getDesignation());
        existing.setHireDate(updated.getHireDate());
        return employeeRepository.saveAndFlush(existing);
    }

    @Transactional
    public void deleteEmployee(Integer id) {
        if (!employeeRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Employee not found");
        }
        employeeRepository.deleteById(id);
        employeeRepository.flush();
    }

    private HotelBranch resolveBranch(Employee employee) {
        Integer id = employee.getBranch() == null ? null : employee.getBranch().getBranchId();
        if (id == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Hotel branch is required");
        }
        return branchRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Hotel branch not found"));
    }
}
